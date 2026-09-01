import { db } from "@shared/infrastructure/database/drizzle.client";

import { PermissionRepository } from "@modules/permission/infrastructure/repositories/permission.repository";
import { PermissionGroupRepository } from "@modules/permission/infrastructure/repositories/permission-group.repository";

import { CreatePermissionUseCase } from "@modules/permission/application/use-cases/create-permission.use-case";
import { UpdatePermissionUseCase } from "@modules/permission/application/use-cases/update-permission.use-case";
import { DeletePermissionUseCase } from "@modules/permission/application/use-cases/delete-permission.use-case";
import { ListPermissionsUseCase } from "@modules/permission/application/use-cases/list-permissions.use-case";
import { ListPermissionsGroupedUseCase } from "@modules/permission/application/use-cases/list-permissions-grouped.use-case";
import {
  CreatePermissionGroupUseCase,
  ListPermissionGroupsUseCase,
} from "@modules/permission/application/use-cases/permission-group.use-cases";

import { PermissionController } from "@modules/permission/presentation/permission.controller";

// 1. Infrastructure
const permissionRepository = new PermissionRepository(db);
const permissionGroupRepository = new PermissionGroupRepository(db);

// 2. Application
const createPermissionUseCase = new CreatePermissionUseCase(
  permissionRepository,
  permissionGroupRepository,
);
const updatePermissionUseCase = new UpdatePermissionUseCase(
  permissionRepository,
  permissionGroupRepository,
);
const deletePermissionUseCase = new DeletePermissionUseCase(
  permissionRepository,
);
const listPermissionsUseCase = new ListPermissionsUseCase(permissionRepository);
const listPermissionsGroupedUseCase = new ListPermissionsGroupedUseCase(
  permissionRepository,
);
const createPermissionGroupUseCase = new CreatePermissionGroupUseCase(
  permissionGroupRepository,
);
const listPermissionGroupsUseCase = new ListPermissionGroupsUseCase(
  permissionGroupRepository,
);

// 3. Presentation
export const permissionController = new PermissionController(
  createPermissionUseCase,
  updatePermissionUseCase,
  deletePermissionUseCase,
  listPermissionsUseCase,
  listPermissionsGroupedUseCase,
  createPermissionGroupUseCase,
  listPermissionGroupsUseCase,
);
