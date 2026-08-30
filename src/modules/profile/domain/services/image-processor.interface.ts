/**
 * Port untuk pemrosesan gambar. Use-case upload-avatar cuma tahu
 * "ada cara mengompres & resize gambar", tidak peduli pakai library
 * `sharp` atau apapun. Implementasi konkret ada di infrastructure
 * (pakai sharp — lihat image-processor.service.ts).
 */
export interface ProcessImageOptions {
  width: number;
  height: number;
  quality: number;
}

export interface IImageProcessor {
  /**
   * Mengambil buffer gambar mentah hasil upload, mengembalikan buffer
   * baru yang sudah di-resize (square crop) & dikompres ke format WebP.
   * WebP dipilih karena rasio kompresi jauh lebih baik dari JPEG/PNG
   * di ukuran file yang sama — cocok untuk avatar kecil.
   */
  compressAndResize(
    inputBuffer: Buffer,
    options: ProcessImageOptions,
  ): Promise<Buffer>;
}
