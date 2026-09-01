import { Request, Response } from "express";
import { ApiResponse } from "@shared/presentation/utils/api-response";
import { PaginationQuery } from "@shared/presentation/validators/common.validator";
import { CreatePermissionUseCase } from "../application/use-cases/create-permission.use-case";
import { UpdatePermissionUseCase } from "../application/use-cases/update-permission.use-case";
import { DeletePermissionUseCase } from "../application/use-cases/delete-permission.use-case";
import { ListPermissionsUseCase } from "../application/use-cases/list-permissions.use-case";
import { ListPermissionsGroupedUseCase } from "../application/use-cases/list-permissions-grouped.use-case";
import { CreatePermissionGroupUseCase, ListPermissionGroupsUseCase } from "../application/use-cases/permission-group.use-cases";
import { CreatePermissionInput, UpdatePermissionInput, CreatePermissionGroupInput } from "./permission.validator";

export class PermissionController {
  constructor(
    private createPermissionUseCase: CreatePermissionUseCase,
    private updatePermissionUseCase: UpdatePermissionUseCase,
    private deletePermissionUseCase: DeletePermissionUseCase,
    private listPermissionsUseCase: ListPermissionsUseCase,
    private listPermissionsGroupedUseCase: ListPermissionsGroupedUseCase,
    private createPermissionGroupUseCase: CreatePermissionGroupUseCase,
    private listPermissionGroupsUseCase: ListPermissionGroupsUseCase
  ) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const dto = req.body as CreatePermissionInput;
    const permission = await this.createPermissionUseCase.execute(dto);
    ApiResponse.created(res, permission, "Permission berhasil dibuat");
  };

  update = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const dto = req.body as UpdatePermissionInput;
    const permission = await this.updatePermissionUseCase.execute(req.params.id, dto);
    ApiResponse.success(res, permission, "Permission berhasil diperbarui");
  };

  delete = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const { wasInUse } = await this.deletePermissionUseCase.execute(req.params.id);
    const message = wasInUse
      ? "Permission berhasil dihapus. Permission ini sebelumnya dipakai di beberapa role, role tersebut otomatis kehilangan permission ini."
      : "Permission berhasil dihapus";
    ApiResponse.success(res, null, message);
  };

  list = async (req: Request, res: Response): Promise<void> => {
    const query = req.query as unknown as PaginationQuery;
    const result = await this.listPermissionsUseCase.execute(query);
    ApiResponse.paginated(res, result.items, result.meta, "Berhasil mengambil daftar permission");
  };

  listGrouped = async (_req: Request, res: Response): Promise<void> => {
    const grouped = await this.listPermissionsGroupedUseCase.execute();
    ApiResponse.success(res, grouped, "Berhasil mengambil permission (dikelompokkan)");
  };

  createGroup = async (req: Request, res: Response): Promise<void> => {
    const dto = req.body as CreatePermissionGroupInput;
    const group = await this.createPermissionGroupUseCase.execute(dto);
    ApiResponse.created(res, group, "Permission group berhasil dibuat");
  };

  listGroups = async (_req: Request, res: Response): Promise<void> => {
    const groups = await this.listPermissionGroupsUseCase.execute();
    ApiResponse.success(res, groups, "Berhasil mengambil daftar permission group");
  };
}
