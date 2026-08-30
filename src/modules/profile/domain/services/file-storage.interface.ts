/**
 * Port untuk penyimpanan file. Sekarang implementasinya local disk,
 * tapi kalau nanti project ini scale up dan pindah ke cloud storage
 * (S3, Cloudinary, dsb), use-case TIDAK PERLU DIUBAH SAMA SEKALI —
 * cukup ganti implementasi di infrastructure & rewiring di container.
 */
export interface IFileStorage {
  /**
   * Simpan buffer file, kembalikan URL/path relatif yang bisa diakses
   * publik (untuk avatar: disimpan sebagai kolom `avatar_url`).
   */
  save(buffer: Buffer, filename: string): Promise<string>;

  /**
   * Hapus file lama. Dipanggil saat user upload avatar baru — supaya
   * file avatar lama tidak menumpuk terus jadi sampah di storage.
   * Boleh no-op (tidak throw) kalau file tidak ditemukan, karena
   * hasil akhir yang diinginkan ("file ini tidak ada") sudah tercapai.
   */
  delete(fileUrl: string): Promise<void>;
}
