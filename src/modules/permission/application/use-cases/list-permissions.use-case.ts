import { IPermissionRepository } from "../../domain/repositories/permission.repository.interface";
import { PaginationParams, PaginatedResult, buildPaginationMeta } from "@shared/application/dtos/pagination.dto";
import { toPermissionResponseDTO, PermissionResponseDTO } from "../dtos/permission.dto";

export interface PermissionListItemDTO extends PermissionResponseDTO {
  groupName: string;
}

/**
 * Beda dengan ListPermissionsGroupedUseCase (ambil SEMUA, dikelompokkan,
 * dipakai UI checklist assign) — use-case ini untuk halaman "kelola
 * permission" biasa: berpagination, bisa di-search, satu tabel flat.
 */
export class ListPermissionsUseCase {
  constructor(private permissionRepository: IPermissionRepository) {}

  async execute(params: PaginationParams): Promise<PaginatedResult<PermissionListItemDTO>> {
    const { items, totalItems } = await this.permissionRepository.list(params);

    const mapped: PermissionListItemDTO[] = items.map((item) => ({
      ...toPermissionResponseDTO(item.permission),
      groupName: item.groupName,
    }));

    return {
      items: mapped,
      meta: buildPaginationMeta(totalItems, params.page, params.limit),
    };
  }
}
