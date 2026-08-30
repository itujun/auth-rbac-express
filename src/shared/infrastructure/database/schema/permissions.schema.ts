import { pgTable, uuid, varchar, text, timestamp } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { permissionGroups } from "./permission-groups.schema";
import { rolePermissions } from "./role-permissions.schema";

export const permissions = pgTable("permissions", {
  id: uuid("id").primaryKey().defaultRandom(),
  permissionGroupId: uuid("permission_group_id")
    .notNull()
    .references(() => permissionGroups.id, { onDelete: "restrict" }),
  name: varchar("name", { length: 100 }).notNull().unique(), // contoh: user.create, role.assign
  description: text("description"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const permissionsRelations = relations(permissions, ({ one, many }) => ({
  group: one(permissionGroups, {
    fields: [permissions.permissionGroupId],
    references: [permissionGroups.id],
  }),
  rolePermissions: many(rolePermissions),
}));

export type Permission = typeof permissions.$inferSelect;
export type NewPermission = typeof permissions.$inferInsert;
