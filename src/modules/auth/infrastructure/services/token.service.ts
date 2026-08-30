import jwt from "jsonwebtoken";
import { createHash } from "crypto";
import {
  ITokenService,
  AccessTokenPayload,
  RefreshTokenPayload,
} from "../../domain/services/token.service.interface";
import { env } from "@config/env";

export class JwtTokenService implements ITokenService {
  generateAccessToken(payload: AccessTokenPayload): string {
    return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions["expiresIn"],
    });
  }

  generateRefreshToken(payload: RefreshTokenPayload): string {
    return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions["expiresIn"],
    });
  }

  /**
   * Kembalikan `null` (bukan throw) kalau verifikasi gagal — filosofinya:
   * "invalid/expired token" adalah OUTCOME YANG WAJAR/DIDUGA dalam alur
   * autentikasi, bukan exceptional case. Use-case yang memanggil ini
   * yang berhak memutuskan mau throw UnauthorizedError atau tidak,
   * bukan dipaksa lewat try-catch di setiap tempat method ini dipanggil.
   */
  verifyAccessToken(token: string): AccessTokenPayload | null {
    try {
      return jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;
    } catch {
      return null;
    }
  }

  verifyRefreshToken(token: string): RefreshTokenPayload | null {
    try {
      return jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshTokenPayload;
    } catch {
      return null;
    }
  }

  /**
   * SHA-256 cukup untuk keperluan ini (bukan untuk password!). Bedanya
   * dengan bcrypt: refresh token JWT sudah random & tinggi entropinya
   * secara default (beda dengan password manusia yang gampang ditebak),
   * jadi tidak butuh salting/slow-hashing seperti bcrypt. SHA-256 di sini
   * cukup untuk mencegah raw token terbaca langsung kalau tabel bocor,
   * sekaligus tetap cepat di-lookup (bcrypt tidak bisa di-index untuk WHERE).
   */
  hashToken(rawToken: string): string {
    return createHash("sha256").update(rawToken).digest("hex");
  }
}
