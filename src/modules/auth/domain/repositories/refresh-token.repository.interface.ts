import { RefreshToken } from "../entities/refresh-token.entity";

export interface IRefreshTokenRepository {
  create(token: RefreshToken): Promise<RefreshToken>;

  /**
   * Dicari berdasarkan HASH-nya, bukan raw token — karena yang
   * disimpan di DB memang hash (lihat token.service.ts nanti).
   */
  findByTokenHash(tokenHash: string): Promise<RefreshToken | null>;

  update(token: RefreshToken): Promise<RefreshToken>;

  /**
   * Revoke SATU token spesifik. Dipakai saat logout dari 1 device.
   */
  revokeById(id: string): Promise<void>;

  /**
   * Revoke SELURUH token dalam satu family sekaligus. Dipanggil di
   * DUA skenario:
   * 1. Reuse detection — token yang sudah di-revoke dipakai lagi
   *    (indikasi dicuri) → seluruh family langsung di-invalidate.
   * 2. Logout eksplisit dari device tertentu yang mau memutus
   *    seluruh rantai rotasi sesi itu.
   */
  revokeFamilyById(familyId: string): Promise<void>;

  /**
   * Revoke SEMUA refresh token milik satu user, dari semua device/family.
   * Dipakai untuk fitur "logout dari semua perangkat" atau saat user
   * ganti password (semua sesi lama harus invalid).
   */
  revokeAllByUserId(userId: string): Promise<void>;

  /**
   * List semua token aktif (belum revoked & belum expired) milik user —
   * berguna untuk fitur "kelola perangkat yang login" di halaman profile.
   */
  findActiveByUserId(userId: string): Promise<RefreshToken[]>;
}
