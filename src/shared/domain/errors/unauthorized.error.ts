import { AppError } from "./app-error";

/**
 * 401 Unauthorized: dipakai saat AUTENTIKASI gagal
 * (belum login, token invalid/expired, credential salah).
 * Beda dengan ForbiddenError (403) yang untuk kegagalan OTORISASI.
 */
export class UnauthorizedError extends AppError {
  constructor(message: string = "Autentikasi diperlukan", details?: unknown) {
    super(message, 401, "UNAUTHORIZED", details);
  }
}
