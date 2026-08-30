import { Request, Response } from "express";
import { ApiResponse } from "@shared/presentation/utils/api-response";
import {
  setAuthCookies,
  clearAuthCookies,
  getRefreshTokenFromCookie,
  getDeviceContext,
} from "@shared/presentation/utils/cookie.util";
import { UnauthorizedError } from "@shared/domain/errors";
import { RegisterUseCase } from "../application/use-cases/register.use-case";
import { LoginUseCase } from "../application/use-cases/login.use-case";
import { RefreshTokenUseCase } from "../application/use-cases/refresh-token.use-case";
import { LogoutUseCase } from "../application/use-cases/logout.use-case";
import { LogoutAllDevicesUseCase } from "../application/use-cases/logout-all-devices.use-case";
import { RegisterInput, LoginInput } from "./auth.validator";

/**
 * Controller TIDAK PERNAH berisi business logic — tugasnya cuma 3:
 * 1. Ambil data yang relevan dari request (body sudah di-validasi middleware)
 * 2. Panggil use-case yang sesuai
 * 3. Terjemahkan hasil use-case jadi HTTP response (termasuk set cookie)
 *
 * Kalau kamu tergoda menambah if/else business rule di sini, itu sinyal
 * logic itu seharusnya pindah ke use-case atau domain entity.
 */
export class AuthController {
  constructor(
    private registerUseCase: RegisterUseCase,
    private loginUseCase: LoginUseCase,
    private refreshTokenUseCase: RefreshTokenUseCase,
    private logoutUseCase: LogoutUseCase,
    private logoutAllDevicesUseCase: LogoutAllDevicesUseCase,
  ) {}

  register = async (req: Request, res: Response): Promise<void> => {
    const dto = req.body as RegisterInput;
    const device = getDeviceContext(req);

    const result = await this.registerUseCase.execute(dto, device);

    setAuthCookies(res, result.accessToken, result.refreshToken);
    ApiResponse.created(res, { user: result.user }, "Registrasi berhasil");
  };

  login = async (req: Request, res: Response): Promise<void> => {
    const dto = req.body as LoginInput;
    const device = getDeviceContext(req);

    const result = await this.loginUseCase.execute(dto, device);

    setAuthCookies(res, result.accessToken, result.refreshToken);
    ApiResponse.success(res, { user: result.user }, "Login berhasil");
  };

  refresh = async (req: Request, res: Response): Promise<void> => {
    const rawRefreshToken = getRefreshTokenFromCookie(req);

    if (!rawRefreshToken) {
      throw new UnauthorizedError(
        "Refresh token tidak ditemukan, silakan login kembali",
      );
    }

    const device = getDeviceContext(req);
    const result = await this.refreshTokenUseCase.execute(
      { rawRefreshToken },
      device,
    );

    setAuthCookies(res, result.accessToken, result.refreshToken);
    ApiResponse.success(
      res,
      { user: result.user },
      "Token berhasil diperbarui",
    );
  };

  logout = async (req: Request, res: Response): Promise<void> => {
    const rawRefreshToken = getRefreshTokenFromCookie(req);

    // Tidak error walau cookie tidak ada — tujuan akhirnya "tidak ada sesi
    // aktif" sudah tercapai (lihat komentar di LogoutUseCase).
    if (rawRefreshToken) {
      await this.logoutUseCase.execute({ rawRefreshToken });
    }

    clearAuthCookies(res);
    ApiResponse.success(res, null, "Logout berhasil");
  };

  logoutAllDevices = async (req: Request, res: Response): Promise<void> => {
    // req.user dijamin ada karena route ini dipasangi authenticate middleware
    const userId = req.user!.sub;

    await this.logoutAllDevicesUseCase.execute({ userId });

    clearAuthCookies(res);
    ApiResponse.success(res, null, "Berhasil logout dari semua perangkat");
  };

  /**
   * Endpoint kecil tapi penting untuk frontend: cek "siapa saya" berdasarkan
   * access token yang aktif. Berguna dipanggil saat aplikasi frontend
   * pertama kali dimuat untuk restore session state.
   */
  me = async (req: Request, res: Response): Promise<void> => {
    ApiResponse.success(
      res,
      { user: req.user },
      "Berhasil mengambil data sesi",
    );
  };
}
