import { AccessTokenPayload } from "@modules/auth/domain/services/token.service.interface";

/**
 * Declaration merging: menambahkan field `user` ke tipe Request bawaan
 * Express, supaya `req.user` dikenali TypeScript di seluruh aplikasi
 * setelah melewati authenticate.middleware.ts, tanpa perlu type casting
 * manual (`req as any`) di setiap controller.
 */
declare global {
  namespace Express {
    interface Request {
      user?: AccessTokenPayload;
    }
  }
}

export {};
