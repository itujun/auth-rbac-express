import { Request, Response, NextFunction, RequestHandler } from "express";

/**
 * Express (versi 4, yang kita pakai) TIDAK otomatis menangkap rejected
 * Promise dari controller async. Kalau controller async throw error tanpa
 * try-catch manual, aplikasi bisa hang atau crash tanpa response dikirim.
 *
 * Wrapper ini membungkus controller async, lalu meneruskan error apapun
 * yang terjadi ke next(error) — supaya ditangkap error-handler.middleware.ts.
 *
 * Pemakaian di controller:
 *   router.post("/login", asyncHandler(authController.login));
 *
 * Tanpa ini kita harus tulis try-catch manual di SETIAP controller,
 * yang bikin kode berulang dan gampang lupa.
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
