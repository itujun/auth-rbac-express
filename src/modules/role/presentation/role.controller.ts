import { Request, Response } from "express";
import { ApiResponse } from "@shared/presentation/utils/api-response";
import { PaginationQuery } from "@shared/presentation/validators/common.validator";
import { CreateRoleUseCase } from "../application/use-cases/create-role.use-case";
import { UpdateRoleUseCase } from "../application/use-cases/update-role.use-case";
import { DeleteRoleUseCase } from "../application/use-cases/delete-role.use-case";
import { ListRolesUseCase } from "../application/use-cases/list-roles.use-case";
import { GetRoleDetailUseCase } from "../application/use-cases/get-role-detail.use-case";
import { AssignPermissionToRoleUseCase } from "../application/use-cases/assign-permission-to-role.use-case";
import { AssignRoleToUserUseCase } from "../application/use-cases/assign-role-to-user.use-case";
import { RemoveRoleFromUserUseCase } from "../application/use-cases/remove-role-from-user.use-case";
import {
  CreateRoleInput,
  UpdateRoleInput,
  AssignPermissionsInput,
  AssignRoleToUserInput,
} from "./role.validator";

export class RoleController {
  constructor(
    private createRoleUseCase: CreateRoleUseCase,
    private updateRoleUseCase: UpdateRoleUseCase,
    private deleteRoleUseCase: DeleteRoleUseCase,
    private listRolesUseCase: ListRolesUseCase,
    private getRoleDetailUseCase: GetRoleDetailUseCase,
    private assignPermissionToRoleUseCase: AssignPermissionToRoleUseCase,
    private assignRoleToUserUseCase: AssignRoleToUserUseCase,
    private removeRoleFromUserUseCase: RemoveRoleFromUserUseCase,
  ) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const dto = req.body as CreateRoleInput;
    const role = await this.createRoleUseCase.execute(dto);
    ApiResponse.created(res, role, "Role berhasil dibuat");
  };

  update = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const dto = req.body as UpdateRoleInput;
    const role = await this.updateRoleUseCase.execute(req.params.id, dto);
    ApiResponse.success(res, role, "Role berhasil diperbarui");
  };

  delete = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    await this.deleteRoleUseCase.execute(req.params.id);
    ApiResponse.noContent(res);
  };

  list = async (req: Request, res: Response): Promise<void> => {
    const query = req.query as unknown as PaginationQuery;
    const result = await this.listRolesUseCase.execute(query);
    ApiResponse.paginated(
      res,
      result.items,
      result.meta,
      "Berhasil mengambil daftar role",
    );
  };

  detail = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const role = await this.getRoleDetailUseCase.execute(req.params.id);
    ApiResponse.success(res, role, "Berhasil mengambil detail role");
  };

  assignPermissions = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const dto = req.body as AssignPermissionsInput;
    const permissions = await this.assignPermissionToRoleUseCase.execute({
      roleId: req.params.id,
      permissionIds: dto.permissionIds,
    });
    ApiResponse.success(
      res,
      { permissions },
      "Permission role berhasil diperbarui",
    );
  };

  assignToUser = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const dto = req.body as AssignRoleToUserInput;
    await this.assignRoleToUserUseCase.execute({
      userId: dto.userId,
      roleId: req.params.id,
    });
    ApiResponse.success(res, null, "Role berhasil diberikan ke user");
  };

  removeFromUser = async (
    req: Request<{ id: string; userId: string }>,
    res: Response
  ): Promise<void> => {
    await this.removeRoleFromUserUseCase.execute({
      userId: req.params.userId,
      roleId: req.params.id,
    });
    ApiResponse.success(res, null, "Role berhasil dilepas dari user");
  };
}
