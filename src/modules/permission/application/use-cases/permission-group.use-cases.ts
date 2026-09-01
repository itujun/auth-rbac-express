import { PermissionGroup } from "../../domain/entities/permission-group.entity";
import { IPermissionGroupRepository } from "../../domain/repositories/permission-group.repository.interface";
import { ConflictError } from "@shared/domain/errors";
import {
  CreatePermissionGroupDTO,
  PermissionGroupResponseDTO,
  toPermissionGroupResponseDTO,
} from "../dtos/permission-group.dto";

export class CreatePermissionGroupUseCase {
  constructor(private permissionGroupRepository: IPermissionGroupRepository) {}

  async execute(
    dto: CreatePermissionGroupDTO,
  ): Promise<PermissionGroupResponseDTO> {
    const nameTaken = await this.permissionGroupRepository.existsByName(
      dto.name,
    );
    if (nameTaken) {
      throw new ConflictError(
        `Permission group dengan nama "${dto.name}" sudah ada`,
      );
    }

    const group = PermissionGroup.create(dto);
    const created = await this.permissionGroupRepository.create(group);
    return toPermissionGroupResponseDTO(created);
  }
}

export class ListPermissionGroupsUseCase {
  constructor(private permissionGroupRepository: IPermissionGroupRepository) {}

  async execute(): Promise<PermissionGroupResponseDTO[]> {
    const groups = await this.permissionGroupRepository.listAll();
    return groups.map(toPermissionGroupResponseDTO);
  }
}
