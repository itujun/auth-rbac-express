import { z } from "zod";

/**
 * `.nullable()` di setiap field: user boleh kirim `null` eksplisit untuk
 * mengosongkan field (misal hapus bio), beda dengan tidak mengirim field
 * sama sekali (`.optional()`) yang berarti "jangan ubah field ini".
 */
export const updateProfileSchema = z.object({
  fullName: z.string().trim().max(150).nullable().optional(),
  bio: z.string().trim().max(500).nullable().optional(),
  phoneNumber: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{8,20}$/, "Format nomor telepon tidak valid")
    .nullable()
    .optional(),
  address: z.string().trim().max(255).nullable().optional(),
  gender: z.enum(["male", "female"]).nullable().optional(),
  birthDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD")
    .nullable()
    .optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
