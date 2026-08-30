import { Response, Request } from "express";
import { COOKIE_NAMES, BASE_COOKIE_OPTIONS } from "@config/constants";
import { parseDurationToMs } from "@shared/domain/utils/duration.util";
import { env } from "@config/env";

/**
 * Dikumpulkan di satu tempat supaya aturan cookie (httpOnly, secure,
 * sameSite, domain, maxAge) SELALU konsisten di setiap endpoint yang
 * set/clear cookie — tidak ada risiko satu endpoint lupa set httpOnly
 * sementara endpoint lain benar.
 */
export const setAuthCookies = (
  res: Response,
  accessToken: string,
  refreshToken: string,
): void => {
  res.cookie(COOKIE_NAMES.ACCESS_TOKEN, accessToken, {
    ...BASE_COOKIE_OPTIONS,
    signed: true,
    domain: env.COOKIE_DOMAIN,
    maxAge: parseDurationToMs(env.JWT_ACCESS_EXPIRES_IN),
  });

  res.cookie(COOKIE_NAMES.REFRESH_TOKEN, refreshToken, {
    ...BASE_COOKIE_OPTIONS,
    signed: true,
    domain: env.COOKIE_DOMAIN,
    maxAge: parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN),
    // Refresh token cuma perlu dikirim ke endpoint auth (refresh/logout),
    // TIDAK PERLU ikut terkirim di setiap request ke seluruh API —
    // mengurangi exposure kalau ada endpoint lain yang rentan.
    path: "/api/v1/auth",
  });
};

export const clearAuthCookies = (res: Response): void => {
  res.clearCookie(COOKIE_NAMES.ACCESS_TOKEN, {
    ...BASE_COOKIE_OPTIONS,
    domain: env.COOKIE_DOMAIN,
  });
  res.clearCookie(COOKIE_NAMES.REFRESH_TOKEN, {
    ...BASE_COOKIE_OPTIONS,
    domain: env.COOKIE_DOMAIN,
    path: "/api/v1/auth",
  });
};

/**
 * Ambil raw refresh token dari signed cookie. `req.signedCookies` (bukan
 * `req.cookies`) karena kita set `signed: true` — kalau signature tidak
 * valid (cookie dipalsukan/diubah manual), Express taruh di `req.cookies`
 * dengan value `false`, dan `req.signedCookies` akan `undefined`.
 */
export const getRefreshTokenFromCookie = (req: Request): string | undefined => {
  return req.signedCookies?.[COOKIE_NAMES.REFRESH_TOKEN];
};

export const getAccessTokenFromCookie = (req: Request): string | undefined => {
  return req.signedCookies?.[COOKIE_NAMES.ACCESS_TOKEN];
};

/**
 * Ekstrak device context (User-Agent, IP) dari request untuk disimpan
 * bersama refresh token — dipakai use-case register/login/refresh.
 */
export const getDeviceContext = (
  req: Request,
): { userAgent: string | null; ipAddress: string | null } => {
  return {
    userAgent: req.get("user-agent") ?? null,
    ipAddress: req.ip ?? null,
  };
};
