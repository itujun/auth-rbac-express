/**
 * Bentuk data yang keluar dari use-case (register/login/refresh) menuju
 * controller. Controller-lah yang nanti memutuskan `accessToken` &
 * `refreshToken` masuk cookie httpOnly (bukan tanggung jawab DTO/use-case
 * untuk tahu soal cookie — itu murni detail HTTP/presentation).
 */
export interface AuthUserDTO {
  id: string;
  email: string;
  username: string;
  isEmailVerified: boolean;
}

export interface AuthResultDTO {
  user: AuthUserDTO;
  accessToken: string;
  refreshToken: string;
}
