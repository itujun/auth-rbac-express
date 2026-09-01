export interface AssignPermissionsDTO {
  roleId: string;
  permissionIds: string[];
}

export interface AssignRoleToUserDTO {
  userId: string;
  roleId: string;
}

import { Role } from "../../domain/entities/role.entity";

export interface RoleResponseDTO {
  id: string;
  name: string;
  description: string | null;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface RoleDetailResponseDTO extends RoleResponseDTO {
  permissions: string[];
}

export const toRoleResponseDTO = (role: Role): RoleResponseDTO => {
  const props = role.toProps();
  return {
    id: props.id,
    name: props.name,
    description: props.description,
    isDefault: props.isDefault,
    createdAt: props.createdAt,
    updatedAt: props.updatedAt,
  };
};
