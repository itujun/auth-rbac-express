import { Router } from "express";
import { asyncHandler } from "@shared/presentation/utils/async-handler";
import { validate } from "@shared/presentation/middlewares/validate.middleware";
import { authenticate } from "@shared/presentation/middlewares/authenticate.middleware";
import { registerSchema, loginSchema } from "./auth.validator";
import { authController } from "@container/auth.container";

const router = Router();

// ── Public routes ─────────────────────────────────────────────────────
router.post(
  "/register",
  validate({ body: registerSchema }),
  asyncHandler(authController.register),
);
router.post(
  "/login",
  validate({ body: loginSchema }),
  asyncHandler(authController.login),
);

// Refresh TIDAK dipasangi `authenticate` — karena tujuannya justru untuk
// mendapatkan access token BARU saat yang lama sudah expired. Keamanannya
// bertumpu pada validasi refresh token itu sendiri di dalam use-case.
router.post("/refresh", asyncHandler(authController.refresh));

// Logout tidak wajib authenticate — supaya tetap bisa "membersihkan"
// cookie di browser client meskipun access token sudah expired duluan.
router.post("/logout", asyncHandler(authController.logout));

// ── Protected routes ──────────────────────────────────────────────────
router.post(
  "/logout-all",
  authenticate,
  asyncHandler(authController.logoutAllDevices),
);
router.get("/me", authenticate, asyncHandler(authController.me));

export default router;
