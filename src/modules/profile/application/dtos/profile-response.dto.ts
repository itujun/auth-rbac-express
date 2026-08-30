export interface ProfileResponseDTO {
  id: string;
  userId: string;
  fullName: string | null;
  avatarUrl: string; // SELALU string (sudah lewat fallback default avatar)
  bio: string | null;
  phoneNumber: string | null;
  address: string | null;
  gender: string | null;
  birthDate: string | null;
  createdAt: Date;
  updatedAt: Date;
}

import { Profile } from "../../domain/entities/profile.entity";

/**
 * Mapper terpusat entity -> DTO response, supaya aturan "avatarUrl selalu
 * fallback ke default" konsisten dipakai di SEMUA use-case yang me-return
 * profile (get, update, upload-avatar) — tidak ditulis ulang 3x terpisah.
 */
export const toProfileResponseDTO = (
  profile: Profile,
  defaultAvatarUrl: string,
): ProfileResponseDTO => {
  const props = profile.toProps();
  return {
    id: props.id,
    userId: props.userId,
    fullName: props.fullName,
    avatarUrl: profile.getAvatarUrlOrDefault(defaultAvatarUrl),
    bio: props.bio,
    phoneNumber: props.phoneNumber,
    address: props.address,
    gender: props.gender,
    birthDate: props.birthDate,
    createdAt: props.createdAt,
    updatedAt: props.updatedAt,
  };
};
