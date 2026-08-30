import { Router } from "express";
import authRoutes from "@modules/auth/presentation/auth.routes";
import profileRoutes from "@modules/profile/presentation/profile.routes";

const router = Router();

// Health check - berguna untuk cek server hidup (dipakai juga oleh load balancer/uptime monitor nanti)
router.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

router.use("/auth", authRoutes);
router.use("/profile", profileRoutes);

// TODO: daftarkan route modul lain di sini setelah dibangun
// router.use("/roles", roleRoutes);
// router.use("/permissions", permissionRoutes);

export default router;
