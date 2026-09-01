import { PermissionGroup } from "../entities/permission-group.entity";

export interface IPermissionGroupRepository {
  findById(id: string): Promise<PermissionGroup | null>;
  findByName(name: string): Promise<PermissionGroup | null>;
  existsByName(name: string): Promise<boolean>;
  listAll(): Promise<PermissionGroup[]>;
  create(group: PermissionGroup): Promise<PermissionGroup>;
}
