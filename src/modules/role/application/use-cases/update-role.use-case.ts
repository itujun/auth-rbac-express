import { IRoleRepository } from "../../domain/repositories/role.repository.interface";
import { NotFoundError, ConflictError } from "@shared/domain/errors";
import { UpdateRoleDTO } from "../dtos/update-role.dto";
import {
  RoleResponseDTO,
  toRoleResponseDTO,
} from "../dtos/assign-permission.dto";

export class UpdateRoleUseCase {
  constructor(private roleRepository: IRoleRepository) {}

  async execute(roleId: string, dto: UpdateRoleDTO): Promise<RoleResponseDTO> {
    const role = await this.roleRepository.findById(roleId);
    if (!role) {
      throw new NotFoundError("Role");
    }

    if (dto.name && dto.name !== role.name) {
      const nameTaken = await this.roleRepository.existsByName(
        dto.name,
        roleId,
      );
      if (nameTaken) {
        throw new ConflictError(`Role dengan nama "${dto.name}" sudah ada`);
      }
    }

    role.update(dto);
    const updated = await this.roleRepository.update(role);
    return toRoleResponseDTO(updated);
  }
}
