import sharp from "sharp";
import {
  IImageProcessor,
  ProcessImageOptions,
} from "../../domain/services/image-processor.interface";

export class SharpImageProcessor implements IImageProcessor {
  async compressAndResize(
    inputBuffer: Buffer,
    options: ProcessImageOptions,
  ): Promise<Buffer> {
    return sharp(inputBuffer)
      .resize(options.width, options.height, {
        // "cover": crop bagian tengah gambar supaya pas jadi persegi,
        // tidak distorsi/stretch seperti "fill". Cocok untuk avatar
        // yang biasanya ditampilkan dalam bentuk lingkaran/persegi.
        fit: "cover",
        position: "center",
      })
      .webp({ quality: options.quality }) // WebP: rasio kompresi terbaik untuk ukuran avatar kecil
      .toBuffer();
  }
}
