import { pgTable, uuid, varchar, timestamp } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { permissions } from "./permissions.schema";

export const permissionGroups = pgTable("permission_groups", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 50 }).notNull().unique(), // contoh: user, role, permission, profile
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const permissionGroupsRelations = relations(
  permissionGroups,
  ({ many }) => ({
    permissions: many(permissions),
  }),
);

export type PermissionGroup = typeof permissionGroups.$inferSelect;
export type NewPermissionGroup = typeof permissionGroups.$inferInsert;
