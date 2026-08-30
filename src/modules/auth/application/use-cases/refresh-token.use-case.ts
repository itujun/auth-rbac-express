import { randomUUID } from "crypto";
import { IUserRepository } from "../../domain/repositories/user.repository.interface";
import { IRefreshTokenRepository } from "../../domain/repositories/refresh-token.repository.interface";
import { ITokenService } from "../../domain/services/token.service.interface";
import { UnauthorizedError } from "@shared/domain/errors";
import { addDurationToDate } from "@shared/domain/utils/duration.util";
import { DeviceContextDTO } from "../dtos/register.dto";
import { AuthResultDTO } from "../dtos/auth-response.dto";
import { env } from "@config/env";

export interface RefreshTokenInputDTO {
  rawRefreshToken: string;
}

export class RefreshTokenUseCase {
  constructor(
    private userRepository: IUserRepository,
    private refreshTokenRepository: IRefreshTokenRepository,
    private tokenService: ITokenService,
  ) {}

  async execute(
    dto: RefreshTokenInputDTO,
    device: DeviceContextDTO,
  ): Promise<AuthResultDTO> {
    const tokenHash = this.tokenService.hashToken(dto.rawRefreshToken);
    const existingToken =
      await this.refreshTokenRepository.findByTokenHash(tokenHash);

    if (!existingToken) {
      // Token tidak dikenal sama sekali — bisa jadi sudah lama expired &
      // dibersihkan, atau memang token palsu. Tidak ada family untuk direvoke.
      throw new UnauthorizedError("Sesi tidak valid, silakan login kembali");
    }

    // ═══════════════════ REUSE DETECTION ═══════════════════
    // Kalau token ini SUDAH di-revoke tapi dipakai lagi untuk refresh,
    // ini indikasi KUAT token telah dicuri: pemilik asli sudah melakukan
    // rotasi (dapat token baru), tapi ada pihak lain yang masih menyimpan
    // & mencoba pakai token LAMA ini. Responnya: revoke SELURUH family,
    // maksa SEMUA pihak (user asli maupun attacker) login ulang.
    if (existingToken.isRevoked) {
      await this.refreshTokenRepository.revokeFamilyById(
        existingToken.familyId,
      );
      throw new UnauthorizedError(
        "Terdeteksi aktivitas mencurigakan pada sesi ini, silakan login kembali",
      );
    }

    if (existingToken.isExpired()) {
      throw new UnauthorizedError("Sesi telah berakhir, silakan login kembali");
    }

    // ═══════════════════ ROTASI TOKEN ═══════════════════
    // Token lama valid & belum pernah dipakai untuk refresh sebelumnya.
    // Buat token baru yang mewarisi familyId yang sama, lalu revoke token lama.
    const rawNewRefreshToken = this.tokenService.generateRefreshToken({
      sub: existingToken.userId,
      jti: randomUUID(),
    });

    const rotatedToken = existingToken.rotate({
      tokenHash: this.tokenService.hashToken(rawNewRefreshToken),
      expiresAt: addDurationToDate(new Date(), env.JWT_REFRESH_EXPIRES_IN),
      userAgent: device.userAgent,
      ipAddress: device.ipAddress,
    });

    const savedNewToken =
      await this.refreshTokenRepository.create(rotatedToken);

    // Tandai token lama sebagai "digantikan", lalu simpan perubahannya
    existingToken.markAsReplacedBy(savedNewToken.id);
    await this.refreshTokenRepository.update(existingToken);

    // ═══════════════════ GENERATE ACCESS TOKEN BARU ═══════════════════
    const userWithRoles = await this.userRepository.findWithRolesAndPermissions(
      existingToken.userId,
    );

    if (!userWithRoles || !userWithRoles.user.canLogin()) {
      // Edge case: user dihapus/dinonaktifkan SETELAH refresh token diterbitkan
      throw new UnauthorizedError(
        "Akun tidak dapat mengakses sistem, silakan hubungi admin",
      );
    }

    const { user, roles, permissions } = userWithRoles;

    const newAccessToken = this.tokenService.generateAccessToken({
      sub: user.id,
      email: user.email,
      username: user.username,
      roles,
      permissions,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        isEmailVerified: user.isEmailVerified,
      },
      accessToken: newAccessToken,
      refreshToken: rawNewRefreshToken,
    };
  }
}
