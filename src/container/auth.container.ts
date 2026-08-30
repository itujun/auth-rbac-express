import { db } from "@shared/infrastructure/database/drizzle.client";

// Infrastructure implementations
import { UserRepository } from "@modules/auth/infrastructure/repositories/user.repository";
import { RefreshTokenRepository } from "@modules/auth/infrastructure/repositories/refresh-token.repository";
import { BcryptPasswordHasher } from "@modules/auth/infrastructure/services/password-hasher.service";
import { JwtTokenService } from "@modules/auth/infrastructure/services/token.service";
import { DefaultRoleAssignerService } from "@modules/auth/infrastructure/services/default-role-assigner.service";

// Use-cases
import { RegisterUseCase } from "@modules/auth/application/use-cases/register.use-case";
import { LoginUseCase } from "@modules/auth/application/use-cases/login.use-case";
import { RefreshTokenUseCase } from "@modules/auth/application/use-cases/refresh-token.use-case";
import { LogoutUseCase } from "@modules/auth/application/use-cases/logout.use-case";
import { LogoutAllDevicesUseCase } from "@modules/auth/application/use-cases/logout-all-devices.use-case";

// Presentation
import { AuthController } from "@modules/auth/presentation/auth.controller";

/**
 * File ini adalah "Composition Root" untuk modul auth — SATU-SATUNYA
 * tempat di seluruh aplikasi di mana implementasi konkret (Bcrypt, Jwt,
 * Drizzle repository) di-"pasangkan" dengan use-case yang cuma kenal
 * interface-nya.
 *
 * Karena kita TIDAK pakai framework DI otomatis (seperti NestJS punya),
 * wiring manual seperti ini menggantikan peran `@Injectable()` +
 * `constructor injection` otomatis. Kamu di sini "merasakan langsung"
 * kenapa DI container itu diciptakan — bayangkan kalau ini modul ke-20
 * dengan dependency yang saling silang, manual wiring akan makin berat,
 * dan itulah alasan framework seperti NestJS punya DI container otomatis.
 */

// 1. Infrastructure layer — instance konkret
const userRepository = new UserRepository(db);
const refreshTokenRepository = new RefreshTokenRepository(db);
const passwordHasher = new BcryptPasswordHasher();
const tokenService = new JwtTokenService();
const defaultRoleAssigner = new DefaultRoleAssignerService(db);

// 2. Application layer — use-case, disuntik dependency lewat constructor
const registerUseCase = new RegisterUseCase(
  userRepository,
  refreshTokenRepository,
  passwordHasher,
  tokenService,
  defaultRoleAssigner,
);

const loginUseCase = new LoginUseCase(
  userRepository,
  refreshTokenRepository,
  passwordHasher,
  tokenService,
);

const refreshTokenUseCase = new RefreshTokenUseCase(
  userRepository,
  refreshTokenRepository,
  tokenService,
);

const logoutUseCase = new LogoutUseCase(refreshTokenRepository, tokenService);

const logoutAllDevicesUseCase = new LogoutAllDevicesUseCase(
  refreshTokenRepository,
);

// 3. Presentation layer — controller, disuntik use-case
export const authController = new AuthController(
  registerUseCase,
  loginUseCase,
  refreshTokenUseCase,
  logoutUseCase,
  logoutAllDevicesUseCase,
);
