import { IRoleRepository } from "../../domain/repositories/role.repository.interface";
import { NotFoundError, ForbiddenError } from "@shared/domain/errors";

export class DeleteRoleUseCase {
  constructor(private roleRepository: IRoleRepository) {}

  async execute(roleId: string): Promise<void> {
    const role = await this.roleRepository.findById(roleId);
    if (!role) {
      throw new NotFoundError("Role");
    }

    // Aturan bisnis dari domain entity — role default (auto-assign saat
    // register) tidak boleh dihapus supaya alur register tidak diam-diam rusak.
    if (!role.isDeletable()) {
      throw new ForbiddenError(
        `Role "${role.name}" adalah role default dan tidak dapat dihapus. Ubah role default terlebih dahulu sebelum menghapus.`,
      );
    }

    await this.roleRepository.softDelete(roleId);
  }
}
