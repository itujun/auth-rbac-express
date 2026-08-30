import { Router } from "express";

const router = Router();

// Health check - berguna untuk cek server hidup (dipakai juga oleh load balancer/uptime monitor nanti)
router.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

// TODO: daftarkan route tiap modul di sini setelah dibangun
// router.use("/auth", authRoutes);
// router.use("/profile", profileRoutes);
// router.use("/roles", roleRoutes);
// router.use("/permissions", permissionRoutes);

export default router;
