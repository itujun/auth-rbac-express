import { IRoleRepository } from "../../domain/repositories/role.repository.interface";
import { AssignRoleToUserDTO } from "../dtos/assign-permission.dto";

export class RemoveRoleFromUserUseCase {
  constructor(private roleRepository: IRoleRepository) {}

  async execute(dto: AssignRoleToUserDTO): Promise<void> {
    // Idempotent, sama seperti LogoutUseCase — kalau memang sudah tidak
    // ter-assign, hasil akhir yang diinginkan sudah tercapai.
    await this.roleRepository.removeRoleFromUser(dto.userId, dto.roleId);
  }
}
