export interface CreatePermissionGroupDTO {
  name: string;
}

import { PermissionGroup } from "../../domain/entities/permission-group.entity";

export interface PermissionGroupResponseDTO {
  id: string;
  name: string;
  createdAt: Date;
}

export const toPermissionGroupResponseDTO = (
  group: PermissionGroup,
): PermissionGroupResponseDTO => {
  const props = group.toProps();
  return { id: props.id, name: props.name, createdAt: props.createdAt };
};
