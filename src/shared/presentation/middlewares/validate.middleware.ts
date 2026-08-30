import { Request, Response, NextFunction, RequestHandler } from "express";
import { ZodType, ZodError } from "zod";
import { ValidationError, FieldError } from "@shared/domain/errors";

/**
 * Schema yang bisa didefinisikan per bagian request. Tidak semua bagian
 * wajib diisi — misal endpoint GET /roles/:id cuma butuh validasi `params`,
 * sedangkan POST /roles butuh validasi `body`.
 */
export interface ValidationSchema {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

/**
 * Mengubah ZodError jadi format FieldError yang konsisten dengan
 * ValidationError kita, supaya response ke client selalu seragam
 * terlepas dari validasi mana yang gagal.
 */
const formatZodError = (error: ZodError): FieldError[] => {
  return error.issues.map((issue) => ({
    field: issue.path.join(".") || "(root)",
    message: issue.message,
  }));
};

/**
 * Middleware factory: dipanggil dengan schema, mengembalikan RequestHandler.
 *
 * Pemakaian di routes:
 *   router.post("/register", validate({ body: registerSchema }), asyncHandler(authController.register));
 *
 * PENTING: hasil parse Zod (bukan req asli) yang di-assign balik ke req.
 * Ini best practice karena Zod bisa melakukan COERCION & DEFAULT VALUE
 * (misal query string "1" di-convert ke number 1, atau field optional
 * diisi default). Kalau kita tetap pakai req asli, hasil coercion itu hilang
 * dan controller harus convert manual lagi.
 */
export const validate = (schema: ValidationSchema): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schema.body) {
        req.body = schema.body.parse(req.body);
      }
      if (schema.query) {
        // req.query di Express bertipe readonly di beberapa versi @types,
        // override lewat Object.assign supaya hasil coercion tetap ke-apply
        const parsedQuery = schema.query.parse(req.query);
        Object.assign(req.query, parsedQuery);
      }
      if (schema.params) {
        const parsedParams = schema.params.parse(req.params);
        Object.assign(req.params, parsedParams);
      }
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        next(new ValidationError(formatZodError(error)));
        return;
      }
      next(error);
    }
  };
};
