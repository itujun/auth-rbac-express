/**
 * DTO (Data Transfer Object) di sini adalah bentuk data yang mengalir
 * MASUK ke use-case. Sengaja dipisah dari `RegisterInput` (hasil parse Zod
 * di presentation layer) walau isinya mirip — supaya application layer
 * tidak "tahu-menahu" soal Zod atau HTTP request sama sekali. Use-case
 * hanya menerima data polos (plain object).
 */
export interface RegisterDTO {
  email: string;
  username: string;
  password: string;
}

/**
 * Info device pengakses, diambil dari HTTP request (User-Agent header, IP)
 * di presentation layer, lalu diteruskan ke use-case untuk disimpan
 * bersama refresh token — berguna untuk fitur "kelola perangkat login".
 */
export interface DeviceContextDTO {
  userAgent: string | null;
  ipAddress: string | null;
}
