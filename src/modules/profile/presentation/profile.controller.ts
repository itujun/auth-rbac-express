import { Request, Response } from "express";
import { ApiResponse } from "@shared/presentation/utils/api-response";
import { ValidationError } from "@shared/domain/errors";
import { GetProfileUseCase } from "../application/use-cases/get-profile.use-case";
import { UpdateProfileUseCase } from "../application/use-cases/update-profile.use-case";
import { UploadAvatarUseCase } from "../application/use-cases/upload-avatar.use-case";
import { UpdateProfileInput } from "./profile.validator";

export class ProfileController {
  constructor(
    private getProfileUseCase: GetProfileUseCase,
    private updateProfileUseCase: UpdateProfileUseCase,
    private uploadAvatarUseCase: UploadAvatarUseCase,
  ) {}

  getMyProfile = async (req: Request, res: Response): Promise<void> => {
    // req.user dijamin ada — route ini selalu dipasangi authenticate middleware
    const userId = req.user!.sub;
    const profile = await this.getProfileUseCase.execute(userId);
    ApiResponse.success(res, profile, "Berhasil mengambil profile");
  };

  updateMyProfile = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.sub;
    const dto = req.body as UpdateProfileInput;
    const profile = await this.updateProfileUseCase.execute(userId, dto);
    ApiResponse.success(res, profile, "Profile berhasil diperbarui");
  };

  uploadAvatar = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.sub;

    // req.file diisi oleh avatarUpload middleware (multer) di routes.
    // Dicek lagi di sini karena field "avatar" boleh saja tidak dikirim
    // sama sekali di request (multer tidak error untuk kasus ini,
    // beda dengan mime type salah/file kebesaran yang sudah ditangani
    // error-handler lewat MulterError).
    if (!req.file) {
      throw new ValidationError([
        { field: "avatar", message: "File avatar wajib diunggah" },
      ]);
    }

    const profile = await this.uploadAvatarUseCase.execute({
      userId,
      fileBuffer: req.file.buffer,
    });

    ApiResponse.success(res, profile, "Avatar berhasil diperbarui");
  };
}
