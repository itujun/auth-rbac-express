import { z } from "zod";

/**
 * Validasi UUID di route params, contoh: GET /roles/:id
 * Dipakai hampir di semua modul untuk endpoint get/update/delete by id.
 */
export const uuidParamSchema = z.object({
  id: z.string().uuid({ message: "ID harus berupa UUID yang valid" }),
});

/**
 * Validasi query pagination, contoh: GET /roles?page=1&limit=10
 *
 * z.coerce dipakai karena query string di HTTP SELALU berupa string,
 * meskipun user kirim "?page=1". Tanpa coerce, "1" (string) akan lolos
 * validasi z.number() dan bikin bug halus di use-case nanti.
 */
export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  search: z.string().trim().optional(),
  sortBy: z.string().trim().optional(),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

/**
 * Validasi password yang dipakai di register & change-password.
 * Dipisah biar konsisten aturan kekuatan password di semua tempat.
 */
export const passwordSchema = z
  .string()
  .min(8, "Password minimal 8 karakter")
  .max(72, "Password maksimal 72 karakter") // batas bcrypt
  .regex(/[a-z]/, "Password harus mengandung huruf kecil")
  .regex(/[A-Z]/, "Password harus mengandung huruf besar")
  .regex(/[0-9]/, "Password harus mengandung angka");

/**
 * Validasi email standar, di-lowercase & trim otomatis supaya
 * "User@Email.com " dan "user@email.com" dianggap sama saat dicari di DB.
 */
export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Format email tidak valid");
