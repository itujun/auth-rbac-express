import { Role } from "../../domain/entities/role.entity";
import { IRoleRepository } from "../../domain/repositories/role.repository.interface";
import { ConflictError } from "@shared/domain/errors";
import { CreateRoleDTO } from "../dtos/create-role.dto";
import {
  RoleResponseDTO,
  toRoleResponseDTO,
} from "../dtos/assign-permission.dto";

export class CreateRoleUseCase {
  constructor(private roleRepository: IRoleRepository) {}

  async execute(dto: CreateRoleDTO): Promise<RoleResponseDTO> {
    const nameTaken = await this.roleRepository.existsByName(dto.name);
    if (nameTaken) {
      throw new ConflictError(`Role dengan nama "${dto.name}" sudah ada`);
    }

    const role = Role.create({
      name: dto.name,
      description: dto.description,
      isDefault: dto.isDefault,
    });

    const created = await this.roleRepository.create(role);
    return toRoleResponseDTO(created);
  }
}
