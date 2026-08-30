import {
  pgTable,
  uuid,
  text,
  boolean,
  varchar,
  timestamp,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { users } from "./users.schema";
import { AnyPgColumn } from "drizzle-orm/pg-core";

export const refreshTokens = pgTable("refresh_tokens", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  // JANGAN simpan raw token, selalu hash (sha256) sebelum disimpan
  tokenHash: text("token_hash").notNull().unique(),
  // Menandai "keluarga" token dari 1 sesi login, dipakai untuk reuse detection
  familyId: uuid("family_id").notNull(),
  isRevoked: boolean("is_revoked").notNull().default(false),
  revokedAt: timestamp("revoked_at"),
  // Self-reference: token pengganti hasil rotasi (nullable)
  replacedById: uuid("replaced_by_id").references(
    (): AnyPgColumn => refreshTokens.id,
  ),
  userAgent: text("user_agent"),
  ipAddress: varchar("ip_address", { length: 45 }), // cukup untuk IPv6
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const refreshTokensRelations = relations(refreshTokens, ({ one }) => ({
  user: one(users, {
    fields: [refreshTokens.userId],
    references: [users.id],
  }),
  replacedBy: one(refreshTokens, {
    fields: [refreshTokens.replacedById],
    references: [refreshTokens.id],
  }),
}));

export type RefreshToken = typeof refreshTokens.$inferSelect;
export type NewRefreshToken = typeof refreshTokens.$inferInsert;
