import multer from "multer";
import { UPLOAD_LIMITS } from "@config/constants";

/**
 * `memoryStorage`: file ditampung di RAM sebagai Buffer (req.file.buffer),
 * BUKAN langsung ditulis ke disk oleh multer. Ini disengaja — supaya
 * `sharp` bisa memproses (compress & resize) buffer tersebut DULU sebelum
 * benar-benar disimpan permanen. Kalau pakai `diskStorage`, file mentah
 * (belum dikompres, bisa berukuran besar) akan langsung tertulis ke disk.
 *
 * Trade-off: memoryStorage tidak cocok untuk file besar (bisa penuhi RAM),
 * tapi untuk avatar yang dibatasi 2MB (lihat MAX_AVATAR_SIZE_MB di .env),
 * ini aman & jadi pilihan paling praktis.
 */
const storage = multer.memoryStorage();

const fileFilter: multer.Options["fileFilter"] = (_req, file, cb) => {
  const isAllowed = (
    UPLOAD_LIMITS.AVATAR_ALLOWED_MIME_TYPES as readonly string[]
  ).includes(file.mimetype);

  if (!isAllowed) {
    // Multer akan membungkus ini jadi MulterError yang ditangkap
    // upload-error-handler di route (lihat profile.routes.ts).
    cb(new Error("Format file tidak didukung. Gunakan JPEG, PNG, atau WebP."));
    return;
  }

  cb(null, true);
};

export const avatarUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: UPLOAD_LIMITS.AVATAR_MAX_SIZE_BYTES,
  },
});
