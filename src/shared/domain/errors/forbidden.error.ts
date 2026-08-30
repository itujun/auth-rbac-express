import { AppError } from "./app-error";

/**
 * 403 Forbidden: user SUDAH terautentikasi (login valid),
 * tapi tidak punya permission/role yang cukup untuk aksi ini.
 * Ini yang dipakai authorize.middleware saat cek permission.
 */
export class ForbiddenError extends AppError {
  constructor(
    message: string = "Anda tidak memiliki izin untuk melakukan aksi ini",
    details?: unknown,
  ) {
    super(message, 403, "FORBIDDEN", details);
  }
}
