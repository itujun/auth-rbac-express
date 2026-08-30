import { IRefreshTokenRepository } from "../../domain/repositories/refresh-token.repository.interface";
import { ITokenService } from "../../domain/services/token.service.interface";

export interface LogoutInputDTO {
  rawRefreshToken: string;
}

/**
 * Logout dari SATU device/sesi saja — cukup revoke refresh token yang
 * dikirim di request ini. Family token TIDAK di-revoke seluruhnya,
 * supaya device/sesi lain yang sedang login tetap tidak terganggu.
 *
 * Access token yang mungkin masih "hidup" di client (belum expired)
 * TIDAK BISA di-invalidate langsung (sifat JWT stateless), tapi karena
 * umurnya pendek (15 menit) dan tidak bisa dipakai untuk refresh lagi,
 * risikonya kecil & bisa diterima (trade-off umum di sistem JWT).
 */
export class LogoutUseCase {
  constructor(
    private refreshTokenRepository: IRefreshTokenRepository,
    private tokenService: ITokenService,
  ) {}

  async execute(dto: LogoutInputDTO): Promise<void> {
    const tokenHash = this.tokenService.hashToken(dto.rawRefreshToken);
    const existingToken =
      await this.refreshTokenRepository.findByTokenHash(tokenHash);

    // Idempotent by design: kalau token tidak ditemukan (sudah revoked/expired
    // sebelumnya), tetap dianggap "berhasil logout" — tidak perlu throw error.
    // User memang berakhir dalam kondisi yang mereka inginkan: tidak punya sesi aktif.
    if (!existingToken) {
      return;
    }

    await this.refreshTokenRepository.revokeById(existingToken.id);
  }
}
