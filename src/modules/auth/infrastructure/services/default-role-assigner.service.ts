import { eq } from "drizzle-orm";
import { Database } from "@shared/infrastructure/database/drizzle.client";
import { roles, userRoles } from "@shared/infrastructure/database/schema";
import { IDefaultRoleAssigner } from "../../domain/services/default-role-assigner.interface";

export class DefaultRoleAssignerService implements IDefaultRoleAssigner {
  constructor(private db: Database) {}

  async assignDefaultRole(userId: string): Promise<void> {
    // Cari role dengan isDefault = true. Kalau admin belum setup role
    // default sama sekali (misal di awal-awal development), `defaultRole`
    // akan undefined — dan method ini sengaja no-op, TIDAK throw error,
    // supaya proses register tetap berhasil.
    const [defaultRole] = await this.db
      .select({ id: roles.id })
      .from(roles)
      .where(eq(roles.isDefault, true))
      .limit(1);

    if (!defaultRole) {
      return;
    }

    await this.db.insert(userRoles).values({
      userId,
      roleId: defaultRole.id,
    });
  }
}
