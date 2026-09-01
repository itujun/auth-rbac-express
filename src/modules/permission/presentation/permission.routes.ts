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
  createPermissionSchema,
  updatePermissionSchema,
  createPermissionGroupSchema,
} from "./permission.validator";
import { permissionController } from "@container/permission.container";

const router = Router();

router.use(authenticate);

// Grouped list & group management dipakai untuk UI checklist assign
// permission di halaman role — permission "role.assign_permission"
// dipakai (bukan "permission.read") karena konteks pemakaiannya
// memang dari halaman kelola role, bukan kelola permission itu sendiri.
router.get(
  "/grouped",
  authorize(["permission.read", "role.assign_permission"]),
  asyncHandler(permissionController.listGrouped),
);

router.get(
  "/",
  authorize("permission.read"),
  validate({ query: paginationQuerySchema }),
  asyncHandler(permissionController.list),
);

router.post(
  "/",
  authorize("permission.create"),
  validate({ body: createPermissionSchema }),
  asyncHandler(permissionController.create),
);

router.patch(
  "/:id",
  authorize("permission.update"),
  validate({ params: uuidParamSchema, body: updatePermissionSchema }),
  asyncHandler(permissionController.update),
);

router.delete(
  "/:id",
  authorize("permission.delete"),
  validate({ params: uuidParamSchema }),
  asyncHandler(permissionController.delete),
);

// Permission group — nested di bawah /permissions/groups
router.get(
  "/groups",
  authorize("permission.read"),
  asyncHandler(permissionController.listGroups),
);
router.post(
  "/groups",
  authorize("permission.create"),
  validate({ body: createPermissionGroupSchema }),
  asyncHandler(permissionController.createGroup),
);

export default router;
