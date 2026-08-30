/**
 * Base class untuk semua error aplikasi (operational errors).
 *
 * Kenapa extend Error bawaan bukan bikin dari nol?
 * Supaya tetap dapat stack trace otomatis dan tetap "instanceof Error".
 *
 * `isOperational` membedakan:
 * - Operational error: hal yang KITA duga bisa terjadi (email sudah dipakai,
 *   resource tidak ditemukan, dsb) → aman ditampilkan pesannya ke client.
 * - Programming error (bug, typo, null reference): TIDAK operational →
 *   jangan bocorkan detail ke client, cukup log & kirim generic message.
 */
export abstract class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean = true;
  public readonly errorCode: string;
  public readonly details?: unknown;

  constructor(
    message: string,
    statusCode: number,
    errorCode: string,
    details?: unknown,
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.details = details;

    // Perlu di-set manual karena TypeScript compile ke ES2022 tapi
    // extend built-in class (Error) punya quirk prototype chain di beberapa target.
    Object.setPrototypeOf(this, new.target.prototype);

    Error.captureStackTrace(this, this.constructor);
  }
}
