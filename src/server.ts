import "./config/env"; // side-effect: validasi env di paling awal, sebelum modul lain di-import

import { createApp } from "./app";
import { env } from "@config/env";

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(
    `🚀 Server berjalan di http://localhost:${env.PORT} [${env.NODE_ENV}]`,
  );
});

/**
 * Graceful shutdown: saat proses menerima sinyal berhenti (misal dari
 * Docker/PM2/Ctrl+C), server diberi kesempatan menyelesaikan request yang
 * sedang berjalan dulu sebelum benar-benar mati, supaya tidak ada request
 * yang terputus di tengah jalan.
 */
const gracefulShutdown = (signal: string) => {
  console.log(`\n${signal} diterima, mematikan server dengan aman...`);
  server.close(() => {
    console.log("Server berhasil dimatikan.");
    process.exit(0);
  });

  // Paksa keluar kalau dalam 10 detik belum selesai (mencegah proses hang)
  setTimeout(() => {
    console.error("Dipaksa keluar karena timeout graceful shutdown.");
    process.exit(1);
  }, 10_000).unref();
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

// Tangkap error yang benar-benar tidak terduga di level proses,
// supaya tidak silent-crash tanpa log sama sekali.
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  process.exit(1);
});
