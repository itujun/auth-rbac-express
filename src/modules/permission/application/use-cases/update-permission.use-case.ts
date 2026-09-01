import { IPermissionRepository } from "../../domain/repositories/permission.repository.interface";
import { IPermissionGroupRepository } from "../../domain/repositories/permission-group.repository.interface";
import { NotFoundError, ConflictError } from "@shared/domain/errors";
import { UpdatePermissionDTO, PermissionResponseDTO, toPermissionResponseDTO } from "../dtos/permission.dto";

export class UpdatePermissionUseCase {
  constructor(
    private permissionRepository: IPermissionRepository,
    private permissionGroupRepository: IPermissionGroupRepository
  ) {}

  async execute(id: string, dto: UpdatePermissionDTO): Promise<PermissionResponseDTO> {
    const permission = await this.permissionRepository.findById(id);
    if (!permission) {
      throw new NotFoundError("Permission");
    }

    // Kalau permissionGroupId ikut diubah, pastikan group tujuan benar-benar ada
    if (dto.permissionGroupId) {
      const group = await this.permissionGroupRepository.findById(dto.permissionGroupId);
      if (!group) {
        throw new NotFoundError("Permission group");
      }
    }

    // Kalau name ikut diubah, pastikan tidak bentrok dengan permission lain
    // (excludeId: permission ini sendiri boleh saja "bentrok" dengan namanya sendiri)
    if (dto.name && dto.name !== permission.name) {
      const nameTaken = await this.permissionRepository.existsByName(dto.name, id);
      if (nameTaken) {
        throw new ConflictError(`Permission dengan nama "${dto.name}" sudah ada`);
      }
    }

    permission.update(dto);
    const updated = await this.permissionRepository.update(permission);
    return toPermissionResponseDTO(updated);
  }
}
