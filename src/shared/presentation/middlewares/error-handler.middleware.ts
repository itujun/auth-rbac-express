import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { MulterError } from "multer";
import { AppError } from "@shared/domain/errors";
import { ApiResponse } from "../utils/api-response";

/**
 * Error handler HARUS didaftarkan PALING TERAKHIR di app.ts,
 * setelah semua routes. Express mengenali ini sebagai error-handling
 * middleware karena punya 4 parameter (err, req, res, next) —
 * jangan hilangkan parameter `next` walau tidak dipakai, atau
 * Express akan menganggapnya middleware biasa.
 */
export const errorHandlerMiddleware = (
  err: unknown,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction,
): void => {
  // 1. Error yang sudah kita definisikan sendiri (operational error)
  if (err instanceof AppError) {
    if (!err.isOperational) {
      console.error("[NON-OPERATIONAL ERROR]", err);
    }
    ApiResponse.error(
      res,
      err.statusCode,
      err.message,
      err.errorCode,
      err.details,
    );
    return;
  }

  // 2. Error validasi dari Zod yang lolos tanpa dibungkus ValidationError
  //    (jaga-jaga, idealnya sudah ditangani di validate.middleware.ts)
  if (err instanceof ZodError) {
    const fieldErrors = err.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    ApiResponse.error(
      res,
      422,
      "Validasi input gagal",
      "VALIDATION_ERROR",
      fieldErrors,
    );
    return;
  }

  // 3. Error dari Multer (upload file) — file kebesaran, dsb
  if (err instanceof MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Ukuran file melebihi batas maksimal"
        : err.message;
    ApiResponse.error(res, 400, message, `UPLOAD_${err.code}`);
    return;
  }

  // 4. Error dari library pihak ketiga yang kita kenali polanya
  if (err instanceof SyntaxError && "body" in err) {
    // Body JSON yang dikirim client tidak valid
    ApiResponse.error(
      res,
      400,
      "Format JSON pada request body tidak valid",
      "INVALID_JSON",
    );
    return;
  }

  // 5. Unknown/unexpected error (bug, error dari dependency, dsb)
  //    JANGAN pernah bocorkan err.message atau stack trace asli ke client
  //    di production — bisa jadi celah informasi untuk attacker.
  console.error("[UNEXPECTED ERROR]", err);

  const isProduction = process.env.NODE_ENV === "production";
  const message = isProduction
    ? "Terjadi kesalahan pada server"
    : err instanceof Error
      ? err.message
      : "Unknown error";

  ApiResponse.error(
    res,
    500,
    message,
    "INTERNAL_SERVER_ERROR",
    isProduction || !(err instanceof Error) ? undefined : { stack: err.stack },
  );
};
