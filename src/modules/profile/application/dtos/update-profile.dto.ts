/**
 * Semua field optional & `| null` — karena update profile bersifat
 * partial update (PATCH semantics): user boleh cuma kirim 1-2 field
 * yang mau diubah, field lain tidak boleh ikut ter-reset.
 */
export interface UpdateProfileDTO {
  fullName?: string | null;
  bio?: string | null;
  phoneNumber?: string | null;
  address?: string | null;
  gender?: string | null;
  birthDate?: string | null;
}
