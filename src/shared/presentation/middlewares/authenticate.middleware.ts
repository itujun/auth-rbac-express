import { Request, Response, NextFunction } from "express";
import { UnauthorizedError } from "@shared/domain/errors";
import { getAccessTokenFromCookie } from "../utils/cookie.util";
import { JwtTokenService } from "@modules/auth/infrastructure/services/token.service";

/**
 * Kenapa middleware SHARED ini boleh import service dari modul AUTH?
 * Ini pengecualian yang disengaja: autentikasi (bukan otorisasi) memang
 * secara konsep "milik" auth, tapi dipakai LINTAS SEMUA MODUL untuk
 * melindungi route. Daripada bikin abstraksi tambahan yang berlebihan
 * untuk 1 dependency ini, kita terima coupling kecil ini sebagai
 * trade-off pragmatis — beda kasus dengan IDefaultRoleAssigner yang
 * memang perlu dipisah karena dipanggil DARI DALAM use-case auth.
 */
const tokenService = new JwtTokenService();

/**
 * Middleware ini HANYA memverifikasi identitas (401 kalau gagal),
 * belum cek permission sama sekali — itu tugas authorize.middleware.ts
 * yang dipasang SETELAH ini di route yang butuh.
 *
 * Pemakaian:
 *   router.get("/profile/me", authenticate, asyncHandler(controller.me));
 */
export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  const token = getAccessTokenFromCookie(req);

  if (!token) {
    next(new UnauthorizedError("Autentikasi diperlukan, silakan login"));
    return;
  }

  const payload = tokenService.verifyAccessToken(token);

  if (!payload) {
    next(
      new UnauthorizedError(
        "Sesi tidak valid atau telah berakhir, silakan login kembali",
      ),
    );
    return;
  }

  req.user = payload;
  next();
};
