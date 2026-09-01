import { IRoleRepository } from "../../domain/repositories/role.repository.interface";
import { NotFoundError, ConflictError } from "@shared/domain/errors";
import { AssignRoleToUserDTO } from "../dtos/assign-permission.dto";

export class AssignRoleToUserUseCase {
  constructor(private roleRepository: IRoleRepository) {}

  async execute(dto: AssignRoleToUserDTO): Promise<void> {
    const role = await this.roleRepository.findById(dto.roleId);
    if (!role) {
      throw new NotFoundError("Role");
    }

    // Catatan: idealnya juga dicek `userRepository.findById(dto.userId)`,
    // tapi itu berarti modul role harus depend ke modul auth. Untuk
    // sekarang, foreign key constraint tabel user_roles sudah cukup
    // sebagai jaring pengaman (insert gagal kalau userId tidak ada).
    const alreadyAssigned = await this.roleRepository.isRoleAssignedToUser(
      dto.userId,
      dto.roleId,
    );
    if (alreadyAssigned) {
      throw new ConflictError("User sudah memiliki role ini");
    }

    await this.roleRepository.assignRoleToUser(dto.userId, dto.roleId);
  }
}
