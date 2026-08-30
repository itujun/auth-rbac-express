import { Request, Response, NextFunction, RequestHandler } from "express";
import { UnauthorizedError, ForbiddenError } from "@shared/domain/errors";

/**
 * Factory function: dipanggil dengan daftar permission yang DIBUTUHKAN,
 * mengembalikan middleware. Pattern ini (factory, bukan middleware
 * langsung) dipakai karena tiap route butuh permission berbeda-beda.
 *
 * PENTING: authorize HARUS dipasang SETELAH authenticate di route,
 * karena bergantung pada `req.user` yang diisi authenticate.
 *
 * Pemakaian:
 *   router.delete(
 *     "/roles/:id",
 *     authenticate,
 *     authorize("role.delete"),
 *     asyncHandler(controller.delete)
 *   );
 *
 * `requireAll = false` (default) berarti OR — user lolos kalau punya
 * SALAH SATU dari permission yang diminta. Set `true` untuk AND —
 * user harus punya SEMUA permission yang diminta.
 */
export const authorize = (
  permissions: string[] | string,
  requireAll = false,
): RequestHandler => {
  const requiredPermissions = Array.isArray(permissions)
    ? permissions
    : [permissions];

  return (req: Request, _res: Response, next: NextFunction): void => {
    // Jaga-jaga kalau authorize dipasang tanpa authenticate sebelumnya
    // (developer error) — tetap ditangani sebagai 401, bukan crash.
    if (!req.user) {
      next(new UnauthorizedError("Autentikasi diperlukan"));
      return;
    }

    const userPermissions = req.user.permissions;

    const hasAccess = requireAll
      ? requiredPermissions.every((p) => userPermissions.includes(p))
      : requiredPermissions.some((p) => userPermissions.includes(p));

    if (!hasAccess) {
      next(
        new ForbiddenError(
          "Anda tidak memiliki izin untuk melakukan aksi ini",
          {
            requiredPermissions,
          },
        ),
      );
      return;
    }

    next();
  };
};
