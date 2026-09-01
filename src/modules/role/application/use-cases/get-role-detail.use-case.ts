import { IRoleRepository } from "../../domain/repositories/role.repository.interface";
import { NotFoundError } from "@shared/domain/errors";
import {
  RoleDetailResponseDTO,
  toRoleResponseDTO,
} from "../dtos/assign-permission.dto";

export class GetRoleDetailUseCase {
  constructor(private roleRepository: IRoleRepository) {}

  async execute(roleId: string): Promise<RoleDetailResponseDTO> {
    const role = await this.roleRepository.findById(roleId);
    if (!role) {
      throw new NotFoundError("Role");
    }

    const permissions =
      await this.roleRepository.getPermissionNamesByRoleId(roleId);

    return {
      ...toRoleResponseDTO(role),
      permissions,
    };
  }
}
