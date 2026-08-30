import { db } from "@shared/infrastructure/database/drizzle.client";
import { env } from "@config/env";

import { ProfileRepository } from "@modules/profile/infrastructure/repositories/profile.repository";
import { SharpImageProcessor } from "@modules/profile/infrastructure/services/image-processor.service";
import { LocalFileStorage } from "@shared/infrastructure/storage/local-storage.service";

import { GetProfileUseCase } from "@modules/profile/application/use-cases/get-profile.use-case";
import { UpdateProfileUseCase } from "@modules/profile/application/use-cases/update-profile.use-case";
import { UploadAvatarUseCase } from "@modules/profile/application/use-cases/upload-avatar.use-case";

import { ProfileController } from "@modules/profile/presentation/profile.controller";

// URL default avatar, dibentuk dari env yang sudah ada — dipakai use-case
// get/update/upload untuk fallback kalau user belum pernah upload avatar sendiri.
const defaultAvatarUrl = `${env.APP_URL}/${env.AVATAR_UPLOAD_DIR}/${env.DEFAULT_AVATAR_FILENAME}`;

// 1. Infrastructure
const profileRepository = new ProfileRepository(db);
const imageProcessor = new SharpImageProcessor();
const fileStorage = new LocalFileStorage(env.AVATAR_UPLOAD_DIR);

// 2. Application
const getProfileUseCase = new GetProfileUseCase(
  profileRepository,
  defaultAvatarUrl,
);
const updateProfileUseCase = new UpdateProfileUseCase(
  profileRepository,
  defaultAvatarUrl,
);
const uploadAvatarUseCase = new UploadAvatarUseCase(
  profileRepository,
  imageProcessor,
  fileStorage,
  defaultAvatarUrl,
);

// 3. Presentation
export const profileController = new ProfileController(
  getProfileUseCase,
  updateProfileUseCase,
  uploadAvatarUseCase,
);
