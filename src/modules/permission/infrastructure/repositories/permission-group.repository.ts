import { eq } from "drizzle-orm";
import { Database } from "@shared/infrastructure/database/drizzle.client";
import { permissionGroups } from "@shared/infrastructure/database/schema";
import { PermissionGroup } from "../../domain/entities/permission-group.entity";
import { IPermissionGroupRepository } from "../../domain/repositories/permission-group.repository.interface";

export class PermissionGroupRepository implements IPermissionGroupRepository {
  constructor(private db: Database) {}

  private toDomain(row: typeof permissionGroups.$inferSelect): PermissionGroup {
    return PermissionGroup.reconstitute({
      id: row.id,
      name: row.name,
      createdAt: row.createdAt,
    });
  }

  async findById(id: string): Promise<PermissionGroup | null> {
    const [row] = await this.db
      .select()
      .from(permissionGroups)
      .where(eq(permissionGroups.id, id))
      .limit(1);
    return row ? this.toDomain(row) : null;
  }

  async findByName(name: string): Promise<PermissionGroup | null> {
    const [row] = await this.db
      .select()
      .from(permissionGroups)
      .where(eq(permissionGroups.name, name))
      .limit(1);
    return row ? this.toDomain(row) : null;
  }

  async existsByName(name: string): Promise<boolean> {
    const [row] = await this.db
      .select({ id: permissionGroups.id })
      .from(permissionGroups)
      .where(eq(permissionGroups.name, name))
      .limit(1);
    return !!row;
  }

  async listAll(): Promise<PermissionGroup[]> {
    const rows = await this.db.select().from(permissionGroups).orderBy(permissionGroups.name);
    return rows.map((row) => this.toDomain(row));
  }

  async create(group: PermissionGroup): Promise<PermissionGroup> {
    const props = group.toProps();
    const [inserted] = await this.db
      .insert(permissionGroups)
      .values({ name: props.name })
      .returning();
    return this.toDomain(inserted);
  }
}
