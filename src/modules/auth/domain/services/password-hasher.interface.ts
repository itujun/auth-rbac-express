/**
 * Port untuk hashing password. Use-case (register, login, change-password)
 * cuma tahu "ada cara hash & compare password", tidak peduli implementasinya
 * pakai bcrypt, argon2, atau apapun. Implementasi konkret ada di
 * infrastructure/services/password-hasher.service.ts (pakai bcrypt).
 */
export interface IPasswordHasher {
  hash(plainPassword: string): Promise<string>;
  compare(plainPassword: string, hash: string): Promise<boolean>;
}
