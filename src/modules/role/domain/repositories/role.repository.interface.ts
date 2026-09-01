import { Role } from "../entities/role.entity";
import { PaginationParams } from "@shared/application/dtos/pagination.dto";

export interface RoleListItem {
  role: Role;
  permissionCount: number;
  userCount: number;
}

export interface IRoleRepository {
  findById(id: string): Promise<Role | null>;
  findByName(name: string): Promise<Role | null>;
  existsByName(name: string, excludeId?: string): Promise<boolean>;

  list(
    params: PaginationParams,
  ): Promise<{ items: RoleListItem[]; totalItems: number }>;

  create(role: Role): Promise<Role>;
  update(role: Role): Promise<Role>;

  /**
   * Soft delete — hard delete tidak dilakukan supaya histori
   * `audit_logs`/`role_permissions` lama tetap bisa ditelusuri.
   */
  softDelete(id: string): Promise<void>;

  /**
   * Ambil daftar NAMA permission yang dimiliki 1 role, dipakai untuk
   * ditampilkan di detail role (bukan untuk cek otorisasi — itu sudah
   * di-embed di JWT saat login, lihat auth module).
   */
  getPermissionNamesByRoleId(roleId: string): Promise<string[]>;

  /**
   * Set (replace total) permission milik 1 role — bukan append.
   * Kalau role sebelumnya punya permission A, B, lalu di-assign C, D,
   * maka hasil akhirnya HANYA C, D (A, B otomatis lepas). Ini lebih
   * predictable untuk UI checklist permission di frontend admin.
   */
  setPermissions(roleId: string, permissionIds: string[]): Promise<void>;

  assignRoleToUser(userId: string, roleId: string): Promise<void>;
  removeRoleFromUser(userId: string, roleId: string): Promise<void>;
  isRoleAssignedToUser(userId: string, roleId: string): Promise<boolean>;
}
