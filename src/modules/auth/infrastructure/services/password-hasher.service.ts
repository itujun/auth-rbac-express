import bcrypt from "bcrypt";
import { IPasswordHasher } from "../../domain/services/password-hasher.interface";
import { env } from "@config/env";

/**
 * Implementasi konkret dari IPasswordHasher. Ini "Adapter" dalam istilah
 * hexagonal architecture — menghubungkan port (interface) ke library
 * eksternal (bcrypt) yang sebenarnya. Use-case tidak pernah import
 * file ini secara langsung — hanya lewat interface, dan wiring-nya
 * dilakukan di container (Dependency Injection manual) nanti.
 */
export class BcryptPasswordHasher implements IPasswordHasher {
  async hash(plainPassword: string): Promise<string> {
    // Salt rounds diambil dari env, bukan hardcode — supaya gampang
    // disesuaikan tanpa ubah kode (misal naikkan ke 12 untuk production
    // kalau server sudah cukup kuat menampung cost komputasinya).
    return bcrypt.hash(plainPassword, env.BCRYPT_SALT_ROUNDS);
  }

  async compare(
    plainPassword: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }
}
