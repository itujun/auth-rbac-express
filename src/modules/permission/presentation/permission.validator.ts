import { z } from "zod";

export const createPermissionSchema = z.object({
  permissionGroupId: z.string().uuid("permissionGroupId harus UUID yang valid"),
  name: z
    .string()
    .trim()
    .min(3)
    .max(100)
    .regex(
      /^[a-z_]+\.[a-z_]+$/,
      'Format nama harus "resource.action", contoh: user.create',
    ),
  description: z.string().trim().max(255).nullable().optional(),
});

export const updatePermissionSchema = createPermissionSchema.partial();

export const createPermissionGroupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2)
    .max(50)
    .regex(/^[a-z_]+$/, "Nama group hanya boleh huruf kecil dan underscore"),
});

export type CreatePermissionInput = z.infer<typeof createPermissionSchema>;
export type UpdatePermissionInput = z.infer<typeof updatePermissionSchema>;
export type CreatePermissionGroupInput = z.infer<
  typeof createPermissionGroupSchema
>;
