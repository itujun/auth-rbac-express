import { Request, Response, NextFunction } from "express";
import { ApiResponse } from "../utils/api-response";

/**
 * Middleware ini didaftarkan SETELAH semua routes tapi SEBELUM
 * errorHandlerMiddleware. Menangkap request ke path yang memang
 * tidak terdaftar sama sekali (misal typo endpoint), BEDA dengan
 * NotFoundError yang dipakai saat route-nya valid tapi resource
 * di database-nya tidak ada (contoh: GET /users/:id, id-nya tidak ada).
 */
export const notFoundMiddleware = (
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  ApiResponse.error(
    res,
    404,
    `Route ${req.method} ${req.originalUrl} tidak ditemukan`,
    "ROUTE_NOT_FOUND",
  );
};
