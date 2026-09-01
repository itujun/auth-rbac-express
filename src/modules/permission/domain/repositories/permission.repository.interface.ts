import { Permission } from "../entities/permission.entity";
import { PaginationParams } from "@shared/application/dtos/pagination.dto";

export interface PermissionListItem {
  permission: Permission;
  groupName: string;
}

export interface IPermissionRepository {
  findById(id: string): Promise<Permission | null>;
  existsByName(name: string, excludeId?: string): Promise<boolean>;
  list(
    params: PaginationParams,
  ): Promise<{ items: PermissionListItem[]; totalItems: number }>;

  /**
   * Ambil SEMUA permission tanpa pagination, dikelompokkan per group.
   * Dipakai UI admin untuk render checklist "assign permission ke role"
   * — di kasus ini pagination justru menyulitkan UX (admin perlu lihat
   * semua opsi sekaligus, bukan di-page).
   */
  findAllGroupedByCategory(): Promise<Record<string, Permission[]>>;

  create(permission: Permission): Promise<Permission>;
  update(permission: Permission): Promise<Permission>;

  /**
   * Hard delete (bukan soft delete seperti Role) — permission yang
   * dihapus otomatis lepas dari semua role lewat ON DELETE CASCADE
   * di tabel role_permissions (lihat schema). Tidak butuh histori
   * "permission yang pernah ada tapi dihapus" seperti halnya role.
   */
  delete(id: string): Promise<void>;

  /**
   * Cek apakah permission ini masih dipakai di role manapun —
   * dipanggil use-case delete untuk memberi peringatan (bukan blokir
   * keras, karena ON DELETE CASCADE sudah menangani secara aman).
   */
  isUsedByAnyRole(id: string): Promise<boolean>;
}
