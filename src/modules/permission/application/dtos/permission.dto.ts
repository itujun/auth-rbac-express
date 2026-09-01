export interface CreatePermissionDTO {
  permissionGroupId: string;
  name: string;
  description?: string | null;
}

export interface UpdatePermissionDTO {
  permissionGroupId?: string;
  name?: string;
  description?: string | null;
}

import { Permission } from "../../domain/entities/permission.entity";

export interface PermissionResponseDTO {
  id: string;
  permissionGroupId: string;
  name: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export const toPermissionResponseDTO = (
  permission: Permission,
): PermissionResponseDTO => {
  const props = permission.toProps();
  return {
    id: props.id,
    permissionGroupId: props.permissionGroupId,
    name: props.name,
    description: props.description,
    createdAt: props.createdAt,
    updatedAt: props.updatedAt,
  };
};
