import { eq, and, ne, isNull, sql, ilike } from "drizzle-orm";
import { Database } from "@shared/infrastructure/database/drizzle.client";
import {
  roles,
  rolePermissions,
  userRoles,
  permissions,
} from "@shared/infrastructure/database/schema";
import { Role } from "../../domain/entities/role.entity";
import {
  IRoleRepository,
  RoleListItem,
} from "../../domain/repositories/role.repository.interface";
import { PaginationParams } from "@shared/application/dtos/pagination.dto";

export class RoleRepository implements IRoleRepository {
  constructor(private db: Database) {}

  private toDomain(row: typeof roles.$inferSelect): Role {
    return Role.reconstitute({
      id: row.id,
      name: row.name,
      description: row.description,
      isDefault: row.isDefault,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      deletedAt: row.deletedAt,
    });
  }

  async findById(id: string): Promise<Role | null> {
    const [row] = await this.db
      .select()
      .from(roles)
      .where(and(eq(roles.id, id), isNull(roles.deletedAt)))
      .limit(1);
    return row ? this.toDomain(row) : null;
  }

  async findByName(name: string): Promise<Role | null> {
    const [row] = await this.db
      .select()
      .from(roles)
      .where(and(eq(roles.name, name), isNull(roles.deletedAt)))
      .limit(1);
    return row ? this.toDomain(row) : null;
  }

  async existsByName(name: string, excludeId?: string): Promise<boolean> {
    const conditions = [eq(roles.name, name), isNull(roles.deletedAt)];
    if (excludeId) {
      conditions.push(ne(roles.id, excludeId));
    }

    const [row] = await this.db
      .select({ id: roles.id })
      .from(roles)
      .where(and(...conditions))
      .limit(1);

    return !!row;
  }

  async list(
    params: PaginationParams,
  ): Promise<{ items: RoleListItem[]; totalItems: number }> {
    const conditions = [isNull(roles.deletedAt)];
    if (params.search) {
      conditions.push(ilike(roles.name, `%${params.search}%`));
    }
    const whereClause = and(...conditions);

    const [{ count }] = await this.db
      .select({ count: sql<number>`count(*)::int` })
      .from(roles)
      .where(whereClause);

    const rows = await this.db
      .select()
      .from(roles)
      .where(whereClause)
      .orderBy(
        params.sortOrder === "asc"
          ? roles.createdAt
          : sql`${roles.createdAt} desc`,
      )
      .limit(params.limit)
      .offset((params.page - 1) * params.limit);

    // Ambil count permission & user untuk setiap role dalam 1 query
    // masing-masing (bukan N+1 query per role) — di-map pakai Map
    // supaya lookup-nya O(1) per role.
    const roleIds = rows.map((r) => r.id);

    const permissionCounts = roleIds.length
      ? await this.db
          .select({
            roleId: rolePermissions.roleId,
            count: sql<number>`count(*)::int`,
          })
          .from(rolePermissions)
          .where(sql`${rolePermissions.roleId} = ANY(${roleIds})`)
          .groupBy(rolePermissions.roleId)
      : [];

    const userCounts = roleIds.length
      ? await this.db
          .select({
            roleId: userRoles.roleId,
            count: sql<number>`count(*)::int`,
          })
          .from(userRoles)
          .where(sql`${userRoles.roleId} = ANY(${roleIds})`)
          .groupBy(userRoles.roleId)
      : [];

    const permissionCountMap = new Map(
      permissionCounts.map((p) => [p.roleId, p.count]),
    );
    const userCountMap = new Map(userCounts.map((u) => [u.roleId, u.count]));

    const items: RoleListItem[] = rows.map((row) => ({
      role: this.toDomain(row),
      permissionCount: permissionCountMap.get(row.id) ?? 0,
      userCount: userCountMap.get(row.id) ?? 0,
    }));

    return { items, totalItems: count };
  }

  async create(role: Role): Promise<Role> {
    const props = role.toProps();
    const [inserted] = await this.db
      .insert(roles)
      .values({
        name: props.name,
        description: props.description,
        isDefault: props.isDefault,
      })
      .returning();

    return this.toDomain(inserted);
  }

  async update(role: Role): Promise<Role> {
    const props = role.toProps();
    const [updated] = await this.db
      .update(roles)
      .set({
        name: props.name,
        description: props.description,
        isDefault: props.isDefault,
        updatedAt: new Date(),
      })
      .where(eq(roles.id, props.id))
      .returning();

    return this.toDomain(updated);
  }

  async softDelete(id: string): Promise<void> {
    await this.db
      .update(roles)
      .set({ deletedAt: new Date() })
      .where(eq(roles.id, id));
  }

  async getPermissionNamesByRoleId(roleId: string): Promise<string[]> {
    const rows = await this.db
      .select({ name: permissions.name })
      .from(rolePermissions)
      .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
      .where(eq(rolePermissions.roleId, roleId));

    return rows.map((r) => r.name);
  }

  async setPermissions(roleId: string, permissionIds: string[]): Promise<void> {
    // Transaksi: hapus semua permission lama, insert yang baru, ATOMIC.
    // Kalau tidak pakai transaksi dan proses gagal di tengah (misal insert
    // gagal karena salah satu permissionId tidak valid), role bisa berakhir
    // TANPA permission sama sekali (delete berhasil, insert gagal) —
    // state yang tidak konsisten dan berbahaya untuk sistem otorisasi.
    await this.db.transaction(async (tx) => {
      await tx
        .delete(rolePermissions)
        .where(eq(rolePermissions.roleId, roleId));

      if (permissionIds.length > 0) {
        await tx.insert(rolePermissions).values(
          permissionIds.map((permissionId) => ({
            roleId,
            permissionId,
          })),
        );
      }
    });
  }

  async assignRoleToUser(userId: string, roleId: string): Promise<void> {
    await this.db.insert(userRoles).values({ userId, roleId });
  }

  async removeRoleFromUser(userId: string, roleId: string): Promise<void> {
    await this.db
      .delete(userRoles)
      .where(and(eq(userRoles.userId, userId), eq(userRoles.roleId, roleId)));
  }

  async isRoleAssignedToUser(userId: string, roleId: string): Promise<boolean> {
    const [row] = await this.db
      .select({ userId: userRoles.userId })
      .from(userRoles)
      .where(and(eq(userRoles.userId, userId), eq(userRoles.roleId, roleId)))
      .limit(1);

    return !!row;
  }
}
