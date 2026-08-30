import { Router } from "express";
import { asyncHandler } from "@shared/presentation/utils/async-handler";
import { validate } from "@shared/presentation/middlewares/validate.middleware";
import { authenticate } from "@shared/presentation/middlewares/authenticate.middleware";
import { avatarUpload } from "@shared/presentation/middlewares/upload.middleware";
import { updateProfileSchema } from "./profile.validator";
import { profileController } from "@container/profile.container";

const router = Router();

// Semua endpoint profile WAJIB login — profile adalah data personal user itu sendiri.
router.use(authenticate);

router.get("/me", asyncHandler(profileController.getMyProfile));
router.patch(
  "/me",
  validate({ body: updateProfileSchema }),
  asyncHandler(profileController.updateMyProfile),
);

// `avatarUpload.single("avatar")`: menerima 1 file dari field form-data
// bernama "avatar". Dipasang SEBELUM controller supaya req.file sudah
// terisi saat masuk ke uploadAvatar handler.
router.post(
  "/me/avatar",
  avatarUpload.single("avatar"),
  asyncHandler(profileController.uploadAvatar),
);

export default router;
