import { Profile } from "../../domain/entities/profile.entity";
import { IProfileRepository } from "../../domain/repositories/profile.repository.interface";
import { UpdateProfileDTO } from "../dtos/update-profile.dto";
import {
  ProfileResponseDTO,
  toProfileResponseDTO,
} from "../dtos/profile-response.dto";

export class UpdateProfileUseCase {
  constructor(
    private profileRepository: IProfileRepository,
    private defaultAvatarUrl: string,
  ) {}

  async execute(
    userId: string,
    dto: UpdateProfileDTO,
  ): Promise<ProfileResponseDTO> {
    let profile = await this.profileRepository.findByUserId(userId);

    // Sama seperti GetProfileUseCase: auto-provision kalau belum ada,
    // supaya user tetap bisa langsung update walau belum pernah GET dulu.
    if (!profile) {
      profile = Profile.createEmpty(userId);
      profile = await this.profileRepository.create(profile);
    }

    profile.updateDetails(dto);
    const updated = await this.profileRepository.update(profile);

    return toProfileResponseDTO(updated, this.defaultAvatarUrl);
  }
}
