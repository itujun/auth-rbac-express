import { eq, and, ne, sql, ilike } from "drizzle-orm";
import { Database } from "@shared/infrastructure/database/drizzle.client";
import {
  permissions,
  permissionGroups,
  rolePermissions,
} from "@shared/infrastructure/database/schema";
import { Permission } from "../../domain/entities/permission.entity";
import {
  IPermissionRepository,
  PermissionListItem,
} from "../../domain/repositories/permission.repository.interface";
import { PaginationParams } from "@shared/application/dtos/pagination.dto";

export class PermissionRepository implements IPermissionRepository {
  constructor(private db: Database) {}

  private toDomain(row: typeof permissions.$inferSelect): Permission {
    return Permission.reconstitute({
      id: row.id,
      permissionGroupId: row.permissionGroupId,
      name: row.name,
      description: row.description,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  async findById(id: string): Promise<Permission | null> {
    const [row] = await this.db
      .select()
      .from(permissions)
      .where(eq(permissions.id, id))
      .limit(1);
    return row ? this.toDomain(row) : null;
  }

  async existsByName(name: string, excludeId?: string): Promise<boolean> {
    const conditions = [eq(permissions.name, name)];
    if (excludeId) conditions.push(ne(permissions.id, excludeId));

    const [row] = await this.db
      .select({ id: permissions.id })
      .from(permissions)
      .where(and(...conditions))
      .limit(1);

    return !!row;
  }

  async list(
    params: PaginationParams,
  ): Promise<{ items: PermissionListItem[]; totalItems: number }> {
    const conditions = params.search
      ? [ilike(permissions.name, `%${params.search}%`)]
      : [];
    const whereClause = conditions.length ? and(...conditions) : undefined;

    const [{ count }] = await this.db
      .select({ count: sql<number>`count(*)::int` })
      .from(permissions)
      .where(whereClause);

    const rows = await this.db
      .select({
        permission: permissions,
        groupName: permissionGroups.name,
      })
      .from(permissions)
      .innerJoin(
        permissionGroups,
        eq(permissions.permissionGroupId, permissionGroups.id),
      )
      .where(whereClause)
      .orderBy(
        params.sortOrder === "asc"
          ? permissions.name
          : sql`${permissions.name} desc`,
      )
      .limit(params.limit)
      .offset((params.page - 1) * params.limit);

    const items: PermissionListItem[] = rows.map((row) => ({
      permission: this.toDomain(row.permission),
      groupName: row.groupName,
    }));

    return { items, totalItems: count };
  }

  async findAllGroupedByCategory(): Promise<Record<string, Permission[]>> {
    const rows = await this.db
      .select({
        permission: permissions,
        groupName: permissionGroups.name,
      })
      .from(permissions)
      .innerJoin(
        permissionGroups,
        eq(permissions.permissionGroupId, permissionGroups.id),
      )
      .orderBy(permissionGroups.name, permissions.name);

    const grouped: Record<string, Permission[]> = {};
    for (const row of rows) {
      const entity = this.toDomain(row.permission);
      if (!grouped[row.groupName]) {
        grouped[row.groupName] = [];
      }
      grouped[row.groupName].push(entity);
    }

    return grouped;
  }

  async create(permission: Permission): Promise<Permission> {
    const props = permission.toProps();
    const [inserted] = await this.db
      .insert(permissions)
      .values({
        permissionGroupId: props.permissionGroupId,
        name: props.name,
        description: props.description,
      })
      .returning();

    return this.toDomain(inserted);
  }

  async update(permission: Permission): Promise<Permission> {
    const props = permission.toProps();
    const [updated] = await this.db
      .update(permissions)
      .set({
        permissionGroupId: props.permissionGroupId,
        name: props.name,
        description: props.description,
        updatedAt: new Date(),
      })
      .where(eq(permissions.id, props.id))
      .returning();

    return this.toDomain(updated);
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(permissions).where(eq(permissions.id, id));
  }

  async isUsedByAnyRole(id: string): Promise<boolean> {
    const [row] = await this.db
      .select({ roleId: rolePermissions.roleId })
      .from(rolePermissions)
      .where(eq(rolePermissions.permissionId, id))
      .limit(1);

    return !!row;
  }
}
