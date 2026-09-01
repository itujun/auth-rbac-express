import "../../../config/env"; // pastikan env divalidasi sebelum apapun

import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { db } from "./drizzle.client";
import {
  permissionGroups,
  permissions,
  roles,
  rolePermissions,
  users,
  userRoles,
} from "./schema";
import { env } from "@config/env";

/**
 * CATATAN ARSITEKTUR: Script ini SENGAJA tidak mengikuti clean architecture
 * (tidak lewat use-case/repository interface) — langsung pakai Drizzle
 * & bcrypt. Ini keputusan sadar, bukan kelalaian: seed script dijalankan
 * SEKALI secara manual di luar siklus hidup normal aplikasi (bukan dipicu
 * HTTP request), jadi tidak perlu testable/swappable seperti use-case.
 * Kesederhanaan lebih penting di sini daripada konsistensi arsitektur.
 *
 * Idempotent by design: aman dijalankan berkali-kali (pakai pengecekan
 * existing data), tidak akan duplikasi data kalau di-run ulang.
 */

const PERMISSION_GROUP_NAMES = [
  "user",
  "profile",
  "role",
  "permission",
] as const;

// Hanya permission yang BENAR-BENAR dipakai oleh authorize() middleware
// di seluruh route yang sudah kita bangun (role & permission module).
const PERMISSIONS_BY_GROUP: Record<
  (typeof PERMISSION_GROUP_NAMES)[number],
  string[]
> = {
  user: [],
  profile: [],
  role: [
    "role.read",
    "role.create",
    "role.update",
    "role.delete",
    "role.assign_permission",
    "role.assign",
  ],
  permission: [
    "permission.read",
    "permission.create",
    "permission.update",
    "permission.delete",
  ],
};

const ADMIN_EMAIL = "admin@example.com";
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "Admin12345"; // WAJIB diganti setelah seeding di environment nyata

async function seed() {
  console.log("🌱 Memulai seeding...\n");

  // ── 1. Permission Groups ────────────────────────────────────────────
  const groupIdByName = new Map<string, string>();

  for (const name of PERMISSION_GROUP_NAMES) {
    const [existing] = await db
      .select()
      .from(permissionGroups)
      .where(eq(permissionGroups.name, name))
      .limit(1);

    if (existing) {
      groupIdByName.set(name, existing.id);
      console.log(`  ↷ Permission group "${name}" sudah ada, dilewati`);
      continue;
    }

    const [inserted] = await db
      .insert(permissionGroups)
      .values({ name })
      .returning();
    groupIdByName.set(name, inserted.id);
    console.log(`  ✓ Permission group "${name}" dibuat`);
  }

  // ── 2. Permissions ───────────────────────────────────────────────────
  const allPermissionIds: string[] = [];

  for (const [groupName, permissionNames] of Object.entries(
    PERMISSIONS_BY_GROUP,
  )) {
    const groupId = groupIdByName.get(groupName)!;

    for (const permName of permissionNames) {
      const [existing] = await db
        .select()
        .from(permissions)
        .where(eq(permissions.name, permName))
        .limit(1);

      if (existing) {
        allPermissionIds.push(existing.id);
        console.log(`  ↷ Permission "${permName}" sudah ada, dilewati`);
        continue;
      }

      const [inserted] = await db
        .insert(permissions)
        .values({ permissionGroupId: groupId, name: permName })
        .returning();

      allPermissionIds.push(inserted.id);
      console.log(`  ✓ Permission "${permName}" dibuat`);
    }
  }

  // ── 3. Roles: admin & member (isDefault) ─────────────────────────────
  let adminRoleId: string;
  const [existingAdminRole] = await db
    .select()
    .from(roles)
    .where(eq(roles.name, "admin"))
    .limit(1);

  if (existingAdminRole) {
    adminRoleId = existingAdminRole.id;
    console.log(`  ↷ Role "admin" sudah ada, dilewati`);
  } else {
    const [insertedAdminRole] = await db
      .insert(roles)
      .values({
        name: "admin",
        description: "Akses penuh ke seluruh fitur administratif",
        isDefault: false,
      })
      .returning();
    adminRoleId = insertedAdminRole.id;
    console.log(`  ✓ Role "admin" dibuat`);
  }

  const [existingMemberRole] = await db
    .select()
    .from(roles)
    .where(eq(roles.name, "member"))
    .limit(1);

  if (existingMemberRole) {
    console.log(`  ↷ Role "member" sudah ada, dilewati`);
  } else {
    await db.insert(roles).values({
      name: "member",
      description: "Role default untuk user baru yang register",
      isDefault: true,
    });
    console.log(`  ✓ Role "member" dibuat (isDefault: true)`);
  }

  // ── 4. Assign SEMUA permission ke role admin ─────────────────────────
  // Pakai transaction + replace total, sama seperti setPermissions()
  // di RoleRepository — supaya konsisten kalau di-run ulang.
  await db.transaction(async (tx) => {
    await tx
      .delete(rolePermissions)
      .where(eq(rolePermissions.roleId, adminRoleId));

    if (allPermissionIds.length > 0) {
      await tx
        .insert(rolePermissions)
        .values(
          allPermissionIds.map((permissionId) => ({
            roleId: adminRoleId,
            permissionId,
          })),
        );
    }
  });
  console.log(
    `  ✓ Semua permission (${allPermissionIds.length}) di-assign ke role "admin"`,
  );

  // ── 5. User admin pertama, langsung diberi role admin ────────────────
  const [existingAdminUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, ADMIN_EMAIL))
    .limit(1);

  let adminUserId: string;
  if (existingAdminUser) {
    adminUserId = existingAdminUser.id;
    console.log(`  ↷ User admin "${ADMIN_EMAIL}" sudah ada, dilewati`);
  } else {
    const passwordHash = await bcrypt.hash(
      ADMIN_PASSWORD,
      env.BCRYPT_SALT_ROUNDS,
    );
    const [insertedUser] = await db
      .insert(users)
      .values({
        email: ADMIN_EMAIL,
        username: ADMIN_USERNAME,
        passwordHash,
        isEmailVerified: true,
      })
      .returning();
    adminUserId = insertedUser.id;
    console.log(
      `  ✓ User admin dibuat — email: ${ADMIN_EMAIL}, password: ${ADMIN_PASSWORD}`,
    );
  }

  const [existingAssignment] = await db
    .select()
    .from(userRoles)
    .where(eq(userRoles.userId, adminUserId))
    .limit(1);

  if (!existingAssignment) {
    await db
      .insert(userRoles)
      .values({ userId: adminUserId, roleId: adminRoleId });
    console.log(`  ✓ Role "admin" di-assign ke user admin`);
  } else {
    console.log(`  ↷ User admin sudah punya role, dilewati`);
  }

  console.log("\n✅ Seeding selesai!");
  console.log(`\n📌 Login sebagai admin: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  console.log("   PENTING: ganti password ini setelah login pertama kali.\n");
}

seed()
  .catch((error) => {
    console.error("❌ Seeding gagal:", error);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
