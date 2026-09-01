import { Router } from "express";
import { asyncHandler } from "@shared/presentation/utils/async-handler";
import { validate } from "@shared/presentation/middlewares/validate.middleware";
import { authenticate } from "@shared/presentation/middlewares/authenticate.middleware";
import { authorize } from "@shared/presentation/middlewares/authorize.middleware";
import {
  uuidParamSchema,
  paginationQuerySchema,
} from "@shared/presentation/validators/common.validator";
import {
  createRoleSchema,
  updateRoleSchema,
  assignPermissionsSchema,
  assignRoleToUserSchema,
} from "./role.validator";
import { roleController } from "@container/role.container";

const router = Router();

// Semua endpoint role WAJIB login DAN wajib permission spesifik —
// ini modul administratif, bukan data personal seperti profile.
router.use(authenticate);

router.get(
  "/",
  authorize("role.read"),
  validate({ query: paginationQuerySchema }),
  asyncHandler(roleController.list),
);

router.get(
  "/:id",
  authorize("role.read"),
  validate({ params: uuidParamSchema }),
  asyncHandler(roleController.detail),
);

router.post(
  "/",
  authorize("role.create"),
  validate({ body: createRoleSchema }),
  asyncHandler(roleController.create),
);

router.patch(
  "/:id",
  authorize("role.update"),
  validate({ params: uuidParamSchema, body: updateRoleSchema }),
  asyncHandler(roleController.update),
);

router.delete(
  "/:id",
  authorize("role.delete"),
  validate({ params: uuidParamSchema }),
  asyncHandler(roleController.delete),
);

// Assign permission ke role — permission tersendiri ("role.assign_permission")
// karena aksi ini secara dampak keamanan JAUH lebih sensitif daripada
// sekadar ubah nama/deskripsi role.
router.put(
  "/:id/permissions",
  authorize("role.assign_permission"),
  validate({ params: uuidParamSchema, body: assignPermissionsSchema }),
  asyncHandler(roleController.assignPermissions),
);

router.post(
  "/:id/users",
  authorize("role.assign"),
  validate({ params: uuidParamSchema, body: assignRoleToUserSchema }),
  asyncHandler(roleController.assignToUser),
);

router.delete(
  "/:id/users/:userId",
  authorize("role.assign"),
  asyncHandler(roleController.removeFromUser),
);

export default router;
