import { IRefreshTokenRepository } from "../../domain/repositories/refresh-token.repository.interface";

export interface LogoutAllDevicesInputDTO {
  userId: string;
}

/**
 * Logout paksa dari SEMUA device/sesi sekaligus. Berguna untuk 2 skenario:
 * 1. User klik "Logout dari semua perangkat" di halaman profile/security.
 * 2. Dipanggil otomatis oleh use-case lain (misal change-password di modul
 *    profile nanti) — best practice: ganti password harus membuat semua
 *    sesi lama tidak valid, memaksa re-login di semua device.
 */
export class LogoutAllDevicesUseCase {
  constructor(private refreshTokenRepository: IRefreshTokenRepository) {}

  async execute(dto: LogoutAllDevicesInputDTO): Promise<void> {
    await this.refreshTokenRepository.revokeAllByUserId(dto.userId);
  }
}
