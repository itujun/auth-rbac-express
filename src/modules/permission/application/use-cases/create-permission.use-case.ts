import { Permission } from "../../domain/entities/permission.entity";
import { IPermissionRepository } from "../../domain/repositories/permission.repository.interface";
import { IPermissionGroupRepository } from "../../domain/repositories/permission-group.repository.interface";
import { ConflictError, NotFoundError } from "@shared/domain/errors";
import {
  CreatePermissionDTO,
  PermissionResponseDTO,
  toPermissionResponseDTO,
} from "../dtos/permission.dto";

export class CreatePermissionUseCase {
  constructor(
    private permissionRepository: IPermissionRepository,
    private permissionGroupRepository: IPermissionGroupRepository,
  ) {}

  async execute(dto: CreatePermissionDTO): Promise<PermissionResponseDTO> {
    const group = await this.permissionGroupRepository.findById(
      dto.permissionGroupId,
    );
    if (!group) {
      throw new NotFoundError("Permission group");
    }

    const nameTaken = await this.permissionRepository.existsByName(dto.name);
    if (nameTaken) {
      throw new ConflictError(`Permission dengan nama "${dto.name}" sudah ada`);
    }

    const permission = Permission.create(dto);
    const created = await this.permissionRepository.create(permission);
    return toPermissionResponseDTO(created);
  }
}
