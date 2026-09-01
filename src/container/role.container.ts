import { db } from "@shared/infrastructure/database/drizzle.client";

import { RoleRepository } from "@modules/role/infrastructure/repositories/role.repository";

import { CreateRoleUseCase } from "@modules/role/application/use-cases/create-role.use-case";
import { UpdateRoleUseCase } from "@modules/role/application/use-cases/update-role.use-case";
import { DeleteRoleUseCase } from "@modules/role/application/use-cases/delete-role.use-case";
import { ListRolesUseCase } from "@modules/role/application/use-cases/list-roles.use-case";
import { GetRoleDetailUseCase } from "@modules/role/application/use-cases/get-role-detail.use-case";
import { AssignPermissionToRoleUseCase } from "@modules/role/application/use-cases/assign-permission-to-role.use-case";
import { AssignRoleToUserUseCase } from "@modules/role/application/use-cases/assign-role-to-user.use-case";
import { RemoveRoleFromUserUseCase } from "@modules/role/application/use-cases/remove-role-from-user.use-case";

import { RoleController } from "@modules/role/presentation/role.controller";

// 1. Infrastructure
const roleRepository = new RoleRepository(db);

// 2. Application
const createRoleUseCase = new CreateRoleUseCase(roleRepository);
const updateRoleUseCase = new UpdateRoleUseCase(roleRepository);
const deleteRoleUseCase = new DeleteRoleUseCase(roleRepository);
const listRolesUseCase = new ListRolesUseCase(roleRepository);
const getRoleDetailUseCase = new GetRoleDetailUseCase(roleRepository);
const assignPermissionToRoleUseCase = new AssignPermissionToRoleUseCase(
  roleRepository,
);
const assignRoleToUserUseCase = new AssignRoleToUserUseCase(roleRepository);
const removeRoleFromUserUseCase = new RemoveRoleFromUserUseCase(roleRepository);

// 3. Presentation
export const roleController = new RoleController(
  createRoleUseCase,
  updateRoleUseCase,
  deleteRoleUseCase,
  listRolesUseCase,
  getRoleDetailUseCase,
  assignPermissionToRoleUseCase,
  assignRoleToUserUseCase,
  removeRoleFromUserUseCase,
);
