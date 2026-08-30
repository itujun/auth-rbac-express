/**
 * Payload yang di-embed ke dalam ACCESS TOKEN JWT.
 * `roles` & `permissions` sengaja diikutsertakan (bukan cuma userId) supaya
 * authorize.middleware.ts bisa cek hak akses TANPA query database di setiap
 * request — cukup decode & baca dari JWT yang sudah tersertifikasi.
 *
 * Trade-off yang perlu diketahui: kalau admin mengubah role/permission user
 * di tengah sesi, perubahan itu baru "terasa" setelah access token expired
 * dan di-refresh (bukan real-time). Ini wajar dan umum dipakai karena
 * access token umurnya pendek (15 menit di project ini).
 */
export interface AccessTokenPayload {
  sub: string; // subject = userId, konvensi standar JWT
  email: string;
  username: string;
  roles: string[];
  permissions: string[];
}

/** Payload MINIMAL untuk refresh token — sengaja tidak bawa roles/permissions
 * karena refresh token cuma dipakai untuk "menukar" jadi access token baru,
 * bukan untuk otorisasi langsung. */
export interface RefreshTokenPayload {
  sub: string; // userId
  jti: string; // JWT ID, dipetakan ke id row refresh_tokens untuk tracing
}

export interface ITokenService {
  generateAccessToken(payload: AccessTokenPayload): string;
  generateRefreshToken(payload: RefreshTokenPayload): string;

  /** Return null (bukan throw) kalau invalid/expired — biar use-case yang putuskan errornya. */
  verifyAccessToken(token: string): AccessTokenPayload | null;
  verifyRefreshToken(token: string): RefreshTokenPayload | null;

  /**
   * Hash refresh token sebelum disimpan ke DB. TIDAK BOLEH menyimpan
   * raw JWT refresh token di database — kalau DB bocor, attacker bisa
   * pakai token itu langsung. Sama prinsipnya dengan hashing password.
   */
  hashToken(rawToken: string): string;
}
