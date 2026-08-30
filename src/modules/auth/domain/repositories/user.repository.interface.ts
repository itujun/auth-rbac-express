import { User } from "../entities/user.entity";

/**
 * Ini adalah PORT (istilah clean architecture / hexagonal architecture)
 * — kontrak yang didefinisikan oleh domain/application, dan akan
 * "dipenuhi" (implement) oleh infrastructure layer (Drizzle).
 *
 * Use-case (application layer) hanya bergantung pada interface ini,
 * TIDAK PERNAH mengimpor Drizzle secara langsung. Ini yang membuat
 * use-case bisa di-unit-test dengan mock repository tanpa DB beneran.
 */
export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;

  /**
   * Dipakai saat register untuk cek availability sekaligus —
   * satu query, dua kondisi, lebih efisien daripada 2x findBy terpisah.
   */
  existsByEmailOrUsername(
    email: string,
    username: string,
  ): Promise<{
    emailTaken: boolean;
    usernameTaken: boolean;
  }>;

  /**
   * Simpan user baru, kembalikan entity dengan `id` yang sudah terisi
   * dari hasil insert database.
   */
  create(user: User): Promise<User>;

  update(user: User): Promise<User>;

  /**
   * Ambil user beserta seluruh role & permission yang dimilikinya
   * (lewat join user_roles → roles → role_permissions → permissions).
   * Dipakai saat login/refresh untuk embed permission ke JWT payload,
   * supaya authorize.middleware tidak perlu query DB di setiap request.
   */
  findWithRolesAndPermissions(userId: string): Promise<{
    user: User;
    roles: string[];
    permissions: string[];
  } | null>;
}
