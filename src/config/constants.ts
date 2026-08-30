/**
 * Konstanta yang dipakai lintas modul. Nilai magic number/string
 * sebaiknya selalu ditaruh di sini, bukan hardcode di tengah logic,
 * supaya gampang ditemukan & diubah.
 */

export const COOKIE_NAMES = {
  ACCESS_TOKEN: "access_token",
  REFRESH_TOKEN: "refresh_token",
} as const;

/** Cookie option dasar yang dipakai di semua auth cookie. */
export const BASE_COOKIE_OPTIONS = {
  httpOnly: true, // JS di browser tidak bisa akses cookie ini (mitigasi XSS)
  secure: process.env.NODE_ENV === "production", // hanya dikirim via HTTPS di production
  sameSite: "lax" as const, // mitigasi CSRF, "lax" cukup untuk kebanyakan kasus SPA
};

export const UPLOAD_LIMITS = {
  AVATAR_MAX_SIZE_BYTES:
    (Number(process.env.MAX_AVATAR_SIZE_MB) || 2) * 1024 * 1024,
  AVATAR_ALLOWED_MIME_TYPES: ["image/jpeg", "image/png", "image/webp"] as const,
  AVATAR_OUTPUT_SIZE: 512, // resize ke 512x512 px
  AVATAR_OUTPUT_QUALITY: 80, // kualitas kompresi webp/jpeg (0-100)
};

export const PERMISSION_GROUPS = {
  USER: "user",
  PROFILE: "profile",
  ROLE: "role",
  PERMISSION: "permission",
} as const;

export const DEFAULT_ROLE_NAME = "member";
