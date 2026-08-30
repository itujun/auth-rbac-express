import { eq } from "drizzle-orm";
import { Database } from "@shared/infrastructure/database/drizzle.client";
import { profiles } from "@shared/infrastructure/database/schema";
import { Profile } from "../../domain/entities/profile.entity";
import { IProfileRepository } from "../../domain/repositories/profile.repository.interface";

export class ProfileRepository implements IProfileRepository {
  constructor(private db: Database) {}

  private toDomain(row: typeof profiles.$inferSelect): Profile {
    return Profile.reconstitute({
      id: row.id,
      userId: row.userId,
      fullName: row.fullName,
      avatarUrl: row.avatarUrl,
      bio: row.bio,
      phoneNumber: row.phoneNumber,
      address: row.address,
      gender: row.gender,
      birthDate: row.birthDate,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  async findByUserId(userId: string): Promise<Profile | null> {
    const [row] = await this.db
      .select()
      .from(profiles)
      .where(eq(profiles.userId, userId))
      .limit(1);
    return row ? this.toDomain(row) : null;
  }

  async create(profile: Profile): Promise<Profile> {
    const props = profile.toProps();
    const [inserted] = await this.db
      .insert(profiles)
      .values({
        userId: props.userId,
        fullName: props.fullName,
        avatarUrl: props.avatarUrl,
        bio: props.bio,
        phoneNumber: props.phoneNumber,
        address: props.address,
        gender: props.gender,
        birthDate: props.birthDate,
      })
      .returning();

    return this.toDomain(inserted);
  }

  async update(profile: Profile): Promise<Profile> {
    const props = profile.toProps();
    const [updated] = await this.db
      .update(profiles)
      .set({
        fullName: props.fullName,
        avatarUrl: props.avatarUrl,
        bio: props.bio,
        phoneNumber: props.phoneNumber,
        address: props.address,
        gender: props.gender,
        birthDate: props.birthDate,
        updatedAt: new Date(),
      })
      .where(eq(profiles.id, props.id))
      .returning();

    return this.toDomain(updated);
  }
}
