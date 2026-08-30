import { Router } from "express";
import authRoutes from "@modules/auth/presentation/auth.routes";

const router = Router();

// Health check - berguna untuk cek server hidup (dipakai juga oleh load balancer/uptime monitor nanti)
router.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

router.use("/auth", authRoutes);

// TODO: daftarkan route modul lain di sini setelah dibangun
// router.use("/profile", profileRoutes);
// router.use("/roles", roleRoutes);
// router.use("/permissions", permissionRoutes);

export default router;
