import { eq, and, gt } from "drizzle-orm";
import { Database } from "@shared/infrastructure/database/drizzle.client";
import { refreshTokens } from "@shared/infrastructure/database/schema";
import { RefreshToken } from "../../domain/entities/refresh-token.entity";
import { IRefreshTokenRepository } from "../../domain/repositories/refresh-token.repository.interface";

export class RefreshTokenRepository implements IRefreshTokenRepository {
  constructor(private db: Database) {}

  private toDomain(row: typeof refreshTokens.$inferSelect): RefreshToken {
    return RefreshToken.reconstitute({
      id: row.id,
      userId: row.userId,
      tokenHash: row.tokenHash,
      familyId: row.familyId,
      isRevoked: row.isRevoked,
      revokedAt: row.revokedAt,
      replacedById: row.replacedById,
      userAgent: row.userAgent,
      ipAddress: row.ipAddress,
      expiresAt: row.expiresAt,
      createdAt: row.createdAt,
    });
  }

  async create(token: RefreshToken): Promise<RefreshToken> {
    const props = token.toProps();
    const [inserted] = await this.db
      .insert(refreshTokens)
      .values({
        userId: props.userId,
        tokenHash: props.tokenHash,
        familyId: props.familyId,
        isRevoked: props.isRevoked,
        userAgent: props.userAgent,
        ipAddress: props.ipAddress,
        expiresAt: props.expiresAt,
      })
      .returning();

    return this.toDomain(inserted);
  }

  async findByTokenHash(tokenHash: string): Promise<RefreshToken | null> {
    const [row] = await this.db
      .select()
      .from(refreshTokens)
      .where(eq(refreshTokens.tokenHash, tokenHash))
      .limit(1);

    return row ? this.toDomain(row) : null;
  }

  async update(token: RefreshToken): Promise<RefreshToken> {
    const props = token.toProps();
    const [updated] = await this.db
      .update(refreshTokens)
      .set({
        isRevoked: props.isRevoked,
        revokedAt: props.revokedAt,
        replacedById: props.replacedById,
      })
      .where(eq(refreshTokens.id, props.id))
      .returning();

    return this.toDomain(updated);
  }

  async revokeById(id: string): Promise<void> {
    await this.db
      .update(refreshTokens)
      .set({ isRevoked: true, revokedAt: new Date() })
      .where(eq(refreshTokens.id, id));
  }

  async revokeFamilyById(familyId: string): Promise<void> {
    await this.db
      .update(refreshTokens)
      .set({ isRevoked: true, revokedAt: new Date() })
      .where(eq(refreshTokens.familyId, familyId));
  }

  async revokeAllByUserId(userId: string): Promise<void> {
    await this.db
      .update(refreshTokens)
      .set({ isRevoked: true, revokedAt: new Date() })
      .where(eq(refreshTokens.userId, userId));
  }

  async findActiveByUserId(userId: string): Promise<RefreshToken[]> {
    const rows = await this.db
      .select()
      .from(refreshTokens)
      .where(
        and(
          eq(refreshTokens.userId, userId),
          eq(refreshTokens.isRevoked, false),
          gt(refreshTokens.expiresAt, new Date()),
        ),
      );

    return rows.map((row) => this.toDomain(row));
  }
}
