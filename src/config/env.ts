import { z } from "zod";
import * as dotenv from "dotenv";

dotenv.config();

/**
 * Semua env var yang dibutuhkan aplikasi divalidasi di sini, SEKALI, saat
 * startup. Kalau ada yang kosong/salah format, aplikasi langsung crash
 * dengan pesan jelas ("JWT_ACCESS_SECRET wajib diisi") — jauh lebih baik
 * daripada nanti error `undefined is not a function` di tengah production
 * gara-gara lupa set secret.
 */
const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(8000),
  APP_URL: z.string().url().default("http://localhost:8000"),

  DATABASE_URL: z.string().min(1, "DATABASE_URL wajib diisi"),

  JWT_ACCESS_SECRET: z
    .string()
    .min(32, "JWT_ACCESS_SECRET minimal 32 karakter"),
  JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_SECRET: z
    .string()
    .min(32, "JWT_REFRESH_SECRET minimal 32 karakter"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),

  COOKIE_SECRET: z.string().min(32, "COOKIE_SECRET minimal 32 karakter"),
  COOKIE_DOMAIN: z.string().default("localhost"),

  MAX_AVATAR_SIZE_MB: z.coerce.number().positive().default(2),
  AVATAR_UPLOAD_DIR: z.string().default("uploads/avatars"),
  DEFAULT_AVATAR_FILENAME: z.string().default("default-avatar.png"),

  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(10).default(10),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Environment variables tidak valid:");
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;

export const isProduction = env.NODE_ENV === "production";
export const isDevelopment = env.NODE_ENV === "development";
export const isTest = env.NODE_ENV === "test";
