import { Profile } from "../../domain/entities/profile.entity";
import { IProfileRepository } from "../../domain/repositories/profile.repository.interface";
import {
  ProfileResponseDTO,
  toProfileResponseDTO,
} from "../dtos/profile-response.dto";

export class GetProfileUseCase {
  constructor(
    private profileRepository: IProfileRepository,
    private defaultAvatarUrl: string,
  ) {}

  async execute(userId: string): Promise<ProfileResponseDTO> {
    let profile = await this.profileRepository.findByUserId(userId);

    // Auto-provisioning: kalau user belum pernah generate baris profile
    // (misal baru saja register & belum pernah buka halaman profile),
    // buat otomatis dengan data kosong. Ini menghindari kebutuhan bikin
    // baris profile manual saat register — tanggung jawab tetap terpisah
    // rapi antara modul auth (identitas) dan modul profile (data personal).
    if (!profile) {
      const emptyProfile = Profile.createEmpty(userId);
      profile = await this.profileRepository.create(emptyProfile);
    }

    return toProfileResponseDTO(profile, this.defaultAvatarUrl);
  }
}
