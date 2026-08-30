import { randomUUID } from "crypto";
import { RefreshToken } from "../../domain/entities/refresh-token.entity";
import { IUserRepository } from "../../domain/repositories/user.repository.interface";
import { IRefreshTokenRepository } from "../../domain/repositories/refresh-token.repository.interface";
import { IPasswordHasher } from "../../domain/services/password-hasher.interface";
import { ITokenService } from "../../domain/services/token.service.interface";
import { UnauthorizedError } from "@shared/domain/errors";
import { addDurationToDate } from "@shared/domain/utils/duration.util";
import { LoginDTO } from "../dtos/login.dto";
import { DeviceContextDTO } from "../dtos/register.dto";
import { AuthResultDTO } from "../dtos/auth-response.dto";
import { env } from "@config/env";

export class LoginUseCase {
  constructor(
    private userRepository: IUserRepository,
    private refreshTokenRepository: IRefreshTokenRepository,
    private passwordHasher: IPasswordHasher,
    private tokenService: ITokenService,
  ) {}

  async execute(
    dto: LoginDTO,
    device: DeviceContextDTO,
  ): Promise<AuthResultDTO> {
    const user = await this.userRepository.findByEmail(dto.email);

    // PENTING: pesan error SENGAJA digeneralisasi ("email atau password salah")
    // untuk KEDUA kasus (user tidak ada / password salah). Kalau pesannya
    // dibedakan ("email tidak ditemukan" vs "password salah"), attacker bisa
    // dipakai untuk USER ENUMERATION — mencari tahu email mana saja yang
    // terdaftar di sistem kita, satu per satu.
    if (!user) {
      throw new UnauthorizedError("Email atau password salah");
    }

    if (!user.canLogin()) {
      // Tetap pesan generik — tidak perlu bocorkan alasan detail (nonaktif/dihapus)
      throw new UnauthorizedError("Email atau password salah");
    }

    const isPasswordValid = await this.passwordHasher.compare(
      dto.password,
      user.passwordHash,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedError("Email atau password salah");
    }

    // Ambil role & permission terbaru untuk di-embed ke access token
    const rolesAndPermissions =
      await this.userRepository.findWithRolesAndPermissions(user.id);
    const roles = rolesAndPermissions?.roles ?? [];
    const permissions = rolesAndPermissions?.permissions ?? [];

    const accessToken = this.tokenService.generateAccessToken({
      sub: user.id,
      email: user.email,
      username: user.username,
      roles,
      permissions,
    });

    // Setiap login baru = family refresh token baru (sesi/device baru)
    const rawRefreshToken = this.tokenService.generateRefreshToken({
      sub: user.id,
      jti: randomUUID(),
    });
    const refreshTokenEntity = RefreshToken.createNew({
      userId: user.id,
      tokenHash: this.tokenService.hashToken(rawRefreshToken),
      expiresAt: addDurationToDate(new Date(), env.JWT_REFRESH_EXPIRES_IN),
      userAgent: device.userAgent,
      ipAddress: device.ipAddress,
    });
    await this.refreshTokenRepository.create(refreshTokenEntity);

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        isEmailVerified: user.isEmailVerified,
      },
      accessToken,
      refreshToken: rawRefreshToken,
    };
  }
}
