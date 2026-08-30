import { AppError } from "./app-error";

/**
 * 409 Conflict: request valid secara format, tapi bentrok dengan
 * state data yang sudah ada. Contoh: register dengan email yang
 * sudah terdaftar, atau bikin role dengan nama yang sudah dipakai.
 */
export class ConflictError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 409, "CONFLICT", details);
  }
}
