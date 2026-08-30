import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import path from "path";

import { env, isDevelopment } from "@config/env";
import mainRouter from "./routes";
import { notFoundMiddleware } from "@shared/presentation/middlewares/not-found.middleware";
import { errorHandlerMiddleware } from "@shared/presentation/middlewares/error-handler.middleware";

export const createApp = (): Application => {
  const app = express();

  // ── 1. Security headers ──────────────────────────────────────────────
  // Harus paling awal, set HTTP header keamanan sebelum apapun diproses.
  app.use(helmet());

  // ── 2. CORS ───────────────────────────────────────────────────────────
  // `credentials: true` WAJIB supaya cookie (access/refresh token) ikut
  // terkirim dari frontend. Kalau credentials true, `origin` TIDAK BOLEH "*",
  // harus eksplisit whitelist domain frontend.
  app.use(
    cors({
      origin: isDevelopment ? true : [env.APP_URL], // dev: izinkan semua origin untuk mempermudah testing
      credentials: true,
    }),
  );

  // ── 3. Compression ───────────────────────────────────────────────────
  // Kompres response body (gzip) untuk hemat bandwidth.
  app.use(compression());

  // ── 4. Request logging ───────────────────────────────────────────────
  // "dev" format lebih ringkas & berwarna, cocok untuk development.
  // Di production biasanya diarahkan ke logger/file, bukan console.
  if (isDevelopment) {
    app.use(morgan("dev"));
  }

  // ── 5. Body parser ────────────────────────────────────────────────────
  // Limit di-set eksplisit untuk mencegah payload attack (body raksasa).
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));

  // ── 6. Cookie parser ──────────────────────────────────────────────────
  // Signed cookie: cookie yang di-set dengan { signed: true } akan
  // diverifikasi keasliannya pakai COOKIE_SECRET, mencegah client
  // memalsukan/mengubah isi cookie secara manual.
  app.use(cookieParser(env.COOKIE_SECRET));

  // ── 7. Static file serving untuk avatar yang sudah diupload ─────────
  app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

  // ── 8. Routes utama ───────────────────────────────────────────────────
  app.use("/api/v1", mainRouter);

  // ── 9. 404 handler ────────────────────────────────────────────────────
  // Diletakkan SETELAH semua routes: kalau request lolos sampai sini,
  // artinya tidak ada route yang cocok.
  app.use(notFoundMiddleware);

  // ── 10. Global error handler ─────────────────────────────────────────
  // WAJIB PALING TERAKHIR. Express mengenali middleware error-handling
  // dari jumlah parameternya (err, req, res, next) — posisinya menentukan
  // middleware/route mana saja yang error-nya bisa ketangkep di sini.
  app.use(errorHandlerMiddleware);

  return app;
};
