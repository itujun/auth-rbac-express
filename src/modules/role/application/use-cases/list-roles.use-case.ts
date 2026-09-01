import { IRoleRepository } from "../../domain/repositories/role.repository.interface";
import {
  PaginationParams,
  PaginatedResult,
  buildPaginationMeta,
} from "@shared/application/dtos/pagination.dto";
import { toRoleResponseDTO } from "../dtos/assign-permission.dto";

export interface RoleListItemDTO {
  id: string;
  name: string;
  description: string | null;
  isDefault: boolean;
  permissionCount: number;
  userCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export class ListRolesUseCase {
  constructor(private roleRepository: IRoleRepository) {}

  async execute(
    params: PaginationParams,
  ): Promise<PaginatedResult<RoleListItemDTO>> {
    const { items, totalItems } = await this.roleRepository.list(params);

    const mapped: RoleListItemDTO[] = items.map((item) => ({
      ...toRoleResponseDTO(item.role),
      permissionCount: item.permissionCount,
      userCount: item.userCount,
    }));

    return {
      items: mapped,
      meta: buildPaginationMeta(totalItems, params.page, params.limit),
    };
  }
}
