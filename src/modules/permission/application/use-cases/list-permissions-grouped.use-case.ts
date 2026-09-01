import { IPermissionRepository } from "../../domain/repositories/permission.repository.interface";
import {
  toPermissionResponseDTO,
  PermissionResponseDTO,
} from "../dtos/permission.dto";

export class ListPermissionsGroupedUseCase {
  constructor(private permissionRepository: IPermissionRepository) {}

  async execute(): Promise<Record<string, PermissionResponseDTO[]>> {
    const grouped = await this.permissionRepository.findAllGroupedByCategory();

    const result: Record<string, PermissionResponseDTO[]> = {};
    for (const [groupName, permissions] of Object.entries(grouped)) {
      result[groupName] = permissions.map(toPermissionResponseDTO);
    }

    return result;
  }
}
