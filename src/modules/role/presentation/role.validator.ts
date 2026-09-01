import { z } from "zod";

export const createRoleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama role minimal 2 karakter")
    .max(50)
    .regex(
      /^[a-z_]+$/,
      "Nama role hanya boleh huruf kecil dan underscore, contoh: content_editor",
    ),
  description: z.string().trim().max(255).nullable().optional(),
  isDefault: z.boolean().optional(),
});

export const updateRoleSchema = createRoleSchema.partial();

export const assignPermissionsSchema = z.object({
  permissionIds: z.array(z.string().uuid()).min(0),
});

export const assignRoleToUserSchema = z.object({
  userId: z.string().uuid("userId harus berupa UUID yang valid"),
});

export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
export type AssignPermissionsInput = z.infer<typeof assignPermissionsSchema>;
export type AssignRoleToUserInput = z.infer<typeof assignRoleToUserSchema>;
