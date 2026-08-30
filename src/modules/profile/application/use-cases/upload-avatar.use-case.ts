import { randomUUID } from "crypto";
import { Profile } from "../../domain/entities/profile.entity";
import { IProfileRepository } from "../../domain/repositories/profile.repository.interface";
import { IImageProcessor } from "../../domain/services/image-processor.interface";
import { IFileStorage } from "../../domain/services/file-storage.interface";
import {
  ProfileResponseDTO,
  toProfileResponseDTO,
} from "../dtos/profile-response.dto";
import { UPLOAD_LIMITS } from "@config/constants";

export interface UploadAvatarInputDTO {
  userId: string;
  fileBuffer: Buffer;
}

export class UploadAvatarUseCase {
  constructor(
    private profileRepository: IProfileRepository,
    private imageProcessor: IImageProcessor,
    private fileStorage: IFileStorage,
    private defaultAvatarUrl: string,
  ) {}

  async execute(dto: UploadAvatarInputDTO): Promise<ProfileResponseDTO> {
    let profile = await this.profileRepository.findByUserId(dto.userId);
    if (!profile) {
      profile = Profile.createEmpty(dto.userId);
      profile = await this.profileRepository.create(profile);
    }

    // 1. Kompres & resize ke ukuran standar avatar (lihat UPLOAD_LIMITS)
    const processedBuffer = await this.imageProcessor.compressAndResize(
      dto.fileBuffer,
      {
        width: UPLOAD_LIMITS.AVATAR_OUTPUT_SIZE,
        height: UPLOAD_LIMITS.AVATAR_OUTPUT_SIZE,
        quality: UPLOAD_LIMITS.AVATAR_OUTPUT_QUALITY,
      },
    );

    // 2. Nama file unik per upload — mencegah cache browser menampilkan
    // avatar lama kalau user ganti avatar dengan nama file yang kebetulan sama.
    const filename = `${dto.userId}-${randomUUID()}.webp`;
    const newAvatarUrl = await this.fileStorage.save(processedBuffer, filename);

    // 3. Hapus avatar lama SETELAH avatar baru berhasil disimpan (bukan sebelum)
    // — supaya kalau proses save avatar baru gagal di tengah jalan, avatar
    // lama tidak ikut hilang sia-sia (fail-safe ordering).
    const oldAvatarUrl = profile.avatarUrl;
    if (oldAvatarUrl) {
      await this.fileStorage.delete(oldAvatarUrl);
    }

    profile.updateAvatarUrl(newAvatarUrl);
    const updated = await this.profileRepository.update(profile);

    return toProfileResponseDTO(updated, this.defaultAvatarUrl);
  }
}
