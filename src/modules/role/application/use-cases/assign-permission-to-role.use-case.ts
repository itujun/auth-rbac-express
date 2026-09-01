import { IRoleRepository } from "../../domain/repositories/role.repository.interface";
import { NotFoundError } from "@shared/domain/errors";
import { AssignPermissionsDTO } from "../dtos/assign-permission.dto";

export class AssignPermissionToRoleUseCase {
  constructor(private roleRepository: IRoleRepository) {}

  async execute(dto: AssignPermissionsDTO): Promise<string[]> {
    const role = await this.roleRepository.findById(dto.roleId);
    if (!role) {
      throw new NotFoundError("Role");
    }

    // Validasi permissionIds yang benar-benar valid (ada di DB) sebaiknya
    // dilakukan di modul permission nanti — untuk sekarang, foreign key
    // constraint di tabel role_permissions sudah jadi jaring pengaman
    // terakhir kalau ada id yang tidak valid (insert akan gagal).
    await this.roleRepository.setPermissions(dto.roleId, dto.permissionIds);

    return this.roleRepository.getPermissionNamesByRoleId(dto.roleId);
  }
}
