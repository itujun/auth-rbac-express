import { randomUUID } from "crypto";
import { User } from "../../domain/entities/user.entity";
import { RefreshToken } from "../../domain/entities/refresh-token.entity";
import { IUserRepository } from "../../domain/repositories/user.repository.interface";
import { IRefreshTokenRepository } from "../../domain/repositories/refresh-token.repository.interface";
import { IPasswordHasher } from "../../domain/services/password-hasher.interface";
import { ITokenService } from "../../domain/services/token.service.interface";
import { IDefaultRoleAssigner } from "../../domain/services/default-role-assigner.interface";
import { ConflictError } from "@shared/domain/errors";
import { addDurationToDate } from "@shared/domain/utils/duration.util";
import { RegisterDTO, DeviceContextDTO } from "../dtos/register.dto";
import { AuthResultDTO } from "../dtos/auth-response.dto";
import { env } from "@config/env";

/**
 * Use-case = SATU alur bisnis spesifik, orkestrasi entity + repository +
 * service lewat interface (bukan implementasi konkret). Ini yang membuatnya
 * gampang di-unit-test: tinggal suntik mock/stub untuk semua dependency
 * di constructor, tanpa perlu database atau library asli.
 */
export class RegisterUseCase {
  constructor(
    private userRepository: IUserRepository,
    private refreshTokenRepository: IRefreshTokenRepository,
    private passwordHasher: IPasswordHasher,
    private tokenService: ITokenService,
    private defaultRoleAssigner: IDefaultRoleAssigner,
  ) {}

  async execute(
    dto: RegisterDTO,
    device: DeviceContextDTO,
  ): Promise<AuthResultDTO> {
    // 1. Cek duplikasi email/username dalam SATU query (efisien)
    const { emailTaken, usernameTaken } =
      await this.userRepository.existsByEmailOrUsername(
        dto.email,
        dto.username,
      );

    if (emailTaken) {
      throw new ConflictError("Email sudah terdaftar");
    }
    if (usernameTaken) {
      throw new ConflictError("Username sudah dipakai");
    }

    // 2. Hash password — TIDAK PERNAH simpan plain password
    const passwordHash = await this.passwordHasher.hash(dto.password);

    // 3. Buat entity User baru & simpan
    const newUser = User.create({
      email: dto.email,
      username: dto.username,
      passwordHash,
    });
    const savedUser = await this.userRepository.create(newUser);

    // 4. Assign role default (misal "member"), no-op kalau belum dikonfigurasi
    await this.defaultRoleAssigner.assignDefaultRole(savedUser.id);

    // 5. Ambil ulang role & permission (untuk jaga-jaga kalau role default
    //    ternyata sudah punya permission ter-assign sejak awal)
    const rolesAndPermissions =
      await this.userRepository.findWithRolesAndPermissions(savedUser.id);
    const roles = rolesAndPermissions?.roles ?? [];
    const permissions = rolesAndPermissions?.permissions ?? [];

    const accessToken = this.tokenService.generateAccessToken({
      sub: savedUser.id,
      email: savedUser.email,
      username: savedUser.username,
      roles,
      permissions,
    });

    // 6. Generate & simpan refresh token (family baru, sesi login baru)
    const rawRefreshToken = this.tokenService.generateRefreshToken({
      sub: savedUser.id,
      jti: randomUUID(),
    });
    const refreshTokenEntity = RefreshToken.createNew({
      userId: savedUser.id,
      tokenHash: this.tokenService.hashToken(rawRefreshToken),
      expiresAt: addDurationToDate(new Date(), env.JWT_REFRESH_EXPIRES_IN),
      userAgent: device.userAgent,
      ipAddress: device.ipAddress,
    });
    await this.refreshTokenRepository.create(refreshTokenEntity);

    return {
      user: {
        id: savedUser.id,
        email: savedUser.email,
        username: savedUser.username,
        isEmailVerified: savedUser.isEmailVerified,
      },
      accessToken,
      refreshToken: rawRefreshToken,
    };
  }
}
