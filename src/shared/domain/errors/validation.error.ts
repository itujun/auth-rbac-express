import { AppError } from "./app-error";

export interface FieldError {
  field: string;
  message: string;
}

/**
 * 422 Unprocessable Entity: dipakai saat validasi DTO (zod) gagal.
 * `fieldErrors` berisi detail per field supaya frontend bisa
 * highlight input mana yang salah.
 */
export class ValidationError extends AppError {
  constructor(
    fieldErrors: FieldError[],
    message: string = "Validasi input gagal",
  ) {
    super(message, 422, "VALIDATION_ERROR", fieldErrors);
  }
}
