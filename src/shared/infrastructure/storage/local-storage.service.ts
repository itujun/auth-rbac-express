import { writeFile, unlink } from "fs/promises";
import path from "path";
import { IFileStorage } from "@modules/profile/domain/services/file-storage.interface";
import { env } from "@config/env";

/**
 * Implementasi local disk. Ditaruh di `shared/infrastructure` (bukan di
 * dalam modul profile) karena secara konsep ini kemampuan generik
 * "simpan file ke disk" yang berpotensi dipakai modul lain nanti
 * (misal upload dokumen di modul lain), bukan spesifik milik profile.
 *
 * Modul profile tetap yang MENDEFINISIKAN kontraknya (IFileStorage ada
 * di domain/services milik profile) karena profile-lah yang PERTAMA
 * kali butuh kemampuan ini — best practice: interface didefinisikan
 * oleh consumer pertamanya, bukan disiapkan "jaga-jaga" di awal.
 */
export class LocalFileStorage implements IFileStorage {
  constructor(private uploadDir: string) {}

  async save(buffer: Buffer, filename: string): Promise<string> {
    const absolutePath = path.join(process.cwd(), this.uploadDir, filename);
    await writeFile(absolutePath, buffer);

    // Return URL relatif yang bisa diakses lewat express.static("/uploads", ...)
    // yang sudah kita pasang di app.ts. Path disimpan sebagai URL, bukan
    // absolute filesystem path, karena ini yang disimpan di kolom avatarUrl
    // dan langsung dipakai frontend sebagai <img src="...">.
    return `${env.APP_URL}/${this.uploadDir}/${filename}`;
  }

  async delete(fileUrl: string): Promise<void> {
    try {
      // Ekstrak filename dari URL lengkap, karena yang disimpan di DB
      // adalah URL, tapi yang perlu dihapus dari disk adalah path lokal.
      const filename = path.basename(fileUrl);

      // Jaga-jaga: jangan pernah hapus default-avatar.png meskipun
      // suatu saat ada bug yang salah passing avatarUrl.
      if (filename === env.DEFAULT_AVATAR_FILENAME) {
        return;
      }

      const absolutePath = path.join(process.cwd(), this.uploadDir, filename);
      await unlink(absolutePath);
    } catch (error) {
      // No-op kalau file memang sudah tidak ada (ENOENT) — hasil akhir
      // yang diinginkan ("file ini tidak ada") sudah tercapai. Error lain
      // (permission, dsb) tetap di-log untuk investigasi, tapi tidak
      // menggagalkan keseluruhan proses upload avatar baru.
      const err = error as NodeJS.ErrnoException;
      if (err.code !== "ENOENT") {
        console.error("[LocalFileStorage] Gagal menghapus file lama:", err);
      }
    }
  }
}
