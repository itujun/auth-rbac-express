import { IPermissionRepository } from "../../domain/repositories/permission.repository.interface";
import { NotFoundError } from "@shared/domain/errors";

export class DeletePermissionUseCase {
  constructor(private permissionRepository: IPermissionRepository) {}

  async execute(id: string): Promise<{ wasInUse: boolean }> {
    const permission = await this.permissionRepository.findById(id);
    if (!permission) {
      throw new NotFoundError("Permission");
    }

    // Dicek dulu SEBELUM delete, karena setelah delete baris role_permissions
    // sudah ikut terhapus (ON DELETE CASCADE) — informasi ini cuma bisa
    // didapat sebelum aksi delete dieksekusi.
    const wasInUse = await this.permissionRepository.isUsedByAnyRole(id);

    await this.permissionRepository.delete(id);

    // Dikembalikan ke controller supaya bisa kasih peringatan informatif
    // ke admin ("permission ini sebelumnya dipakai di beberapa role,
    // role tersebut otomatis kehilangan permission ini").
    return { wasInUse };
  }
}
