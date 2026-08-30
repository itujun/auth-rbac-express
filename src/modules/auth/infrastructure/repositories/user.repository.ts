import { eq, or } from "drizzle-orm";
import { Database } from "@shared/infrastructure/database/drizzle.client";
import {
  users,
  userRoles,
  roles,
  rolePermissions,
  permissions,
} from "@shared/infrastructure/database/schema";
import { User } from "../../domain/entities/user.entity";
import { IUserRepository } from "../../domain/repositories/user.repository.interface";

export class UserRepository implements IUserRepository {
  constructor(private db: Database) {}

  /**
   * Helper privat: mapping 1 baris tabel `users` (bentuk Drizzle)
   * menjadi instance domain entity `User`. SEMUA method di bawah
   * yang mengembalikan User HARUS lewat mapper ini — supaya konsisten
   * dan kalau nanti kolom tabel berubah, cukup update di SATU tempat.
   */
  private toDomain(row: typeof users.$inferSelect): User {
    return User.reconstitute({
      id: row.id,
      email: row.email,
      username: row.username,
      passwordHash: row.passwordHash,
      isActive: row.isActive,
      isEmailVerified: row.isEmailVerified,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      deletedAt: row.deletedAt,
    });
  }

  async findById(id: string): Promise<User | null> {
    const [row] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return row ? this.toDomain(row) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const [row] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    return row ? this.toDomain(row) : null;
  }

  async findByUsername(username: string): Promise<User | null> {
    const [row] = await this.db
      .select()
      .from(users)
      .where(eq(users.username, username))
      .limit(1);
    return row ? this.toDomain(row) : null;
  }

  async existsByEmailOrUsername(
    email: string,
    username: string,
  ): Promise<{ emailTaken: boolean; usernameTaken: boolean }> {
    // Satu query dengan OR, lalu bandingkan di kode — lebih efisien
    // daripada 2 query terpisah (2 round-trip ke DB).
    const rows = await this.db
      .select({ email: users.email, username: users.username })
      .from(users)
      .where(or(eq(users.email, email), eq(users.username, username)));

    return {
      emailTaken: rows.some((r) => r.email === email),
      usernameTaken: rows.some((r) => r.username === username),
    };
  }

  async create(user: User): Promise<User> {
    const props = user.toProps();
    const [inserted] = await this.db
      .insert(users)
      .values({
        email: props.email,
        username: props.username,
        passwordHash: props.passwordHash,
        isActive: props.isActive,
        isEmailVerified: props.isEmailVerified,
      })
      .returning();

    return this.toDomain(inserted);
  }

  async update(user: User): Promise<User> {
    const props = user.toProps();
    const [updated] = await this.db
      .update(users)
      .set({
        email: props.email,
        username: props.username,
        passwordHash: props.passwordHash,
        isActive: props.isActive,
        isEmailVerified: props.isEmailVerified,
        updatedAt: new Date(),
        deletedAt: props.deletedAt,
      })
      .where(eq(users.id, props.id))
      .returning();

    return this.toDomain(updated);
  }

  async findWithRolesAndPermissions(
    userId: string,
  ): Promise<{ user: User; roles: string[]; permissions: string[] } | null> {
    const [userRow] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!userRow) {
      return null;
    }

    // Join berantai: user_roles -> roles, lalu role_permissions -> permissions.
    // Dilakukan 2 query terpisah (bukan 1 query join raksasa) supaya hasilnya
    // gampang di-dedupe dan dibaca — trade-off yang wajar untuk data seukuran ini.
    const roleRows = await this.db
      .select({ name: roles.name })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(eq(userRoles.userId, userId));

    const roleNames = roleRows.map((r) => r.name);

    let permissionNames: string[] = [];
    if (roleNames.length > 0) {
      const permissionRows = await this.db
        .selectDistinct({ name: permissions.name })
        .from(userRoles)
        .innerJoin(
          rolePermissions,
          eq(userRoles.roleId, rolePermissions.roleId),
        )
        .innerJoin(
          permissions,
          eq(rolePermissions.permissionId, permissions.id),
        )
        .where(eq(userRoles.userId, userId));

      permissionNames = permissionRows.map((p) => p.name);
    }

    return {
      user: this.toDomain(userRow),
      roles: roleNames,
      permissions: permissionNames,
    };
  }
}
