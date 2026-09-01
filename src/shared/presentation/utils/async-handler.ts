import { Request, Response, NextFunction, RequestHandler } from "express";
import { ParamsDictionary } from "express-serve-static-core";

/**
 * Express (versi 5, yang kita pakai) TIDAK otomatis menangkap rejected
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
 *
 * DIBUAT GENERIC <P>: supaya controller yang mendeklarasikan tipe params
 * spesifik (misal `Request<{ id: string }>`) tetap type-safe saat dibungkus
 * asyncHandler — tanpa generic, TypeScript akan memaksa semua controller
 * memakai `Request` polos (ParamsDictionary), padahal kita justru sengaja
 * mendeklarasikan bentuk params yang lebih spesifik di controller.
 */
export const asyncHandler = <P = ParamsDictionary>(
  fn: (req: Request<P>, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler<P> => {
  return (req, res, next) => {
    Promise.resolve(fn(req as Request<P>, res, next)).catch(next);
  };
};
