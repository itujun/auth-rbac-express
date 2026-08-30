/**
 * Kenapa interface ini ada di modul AUTH, bukan cuma import repository
 * dari modul ROLE secara langsung?
 *
 * Prinsip modular architecture: modul auth TIDAK BOLEH bergantung langsung
 * ke internal modul role (melanggar batas modul, bikin coupling erat).
 * Auth cukup butuh SATU kemampuan sempit: "kasih user ini role default".
 * Implementasinya nanti tinggal query tabel `user_roles` & `roles` langsung
 * di infrastructure layer, tanpa harus tahu-menahu struktur internal modul role.
 */
export interface IDefaultRoleAssigner {
  /**
   * Assign role dengan `isDefault = true` ke user yang baru register.
   * Kalau tidak ada role default yang di-setup (misal admin belum bikin),
   * method ini boleh no-op (tidak melempar error) — supaya register tetap
   * berhasil walau role default belum dikonfigurasi.
   */
  assignDefaultRole(userId: string): Promise<void>;
}
