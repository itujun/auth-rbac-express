/**
 * Domain Entity vs Database Schema — ini konsep paling penting di clean architecture:
 *
 * `users.schema.ts` (infrastructure) = bentuk data APA ADANYA di tabel Postgres.
 * `User` (domain, file ini)          = objek bisnis yang MEMBAWA ATURAN & PERILAKU.
 *
 * Use-case tidak pernah bicara langsung dengan tipe hasil query Drizzle;
 * repository implementation di infrastructure yang bertugas MEMETAKAN
 * baris tabel → instance User ini (lihat user.repository.ts nanti).
 *
 * Keuntungannya: kalau besok ganti ORM dari Drizzle ke Prisma, use-case
 * dan aturan bisnis di sini TIDAK PERLU DIUBAH SAMA SEKALI — yang berubah
 * cuma cara mapping di infrastructure.
 */

export interface UserProps {
  id: string;
  email: string;
  username: string;
  passwordHash: string;
  isActive: boolean;
  isEmailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export class User {
  private constructor(private props: UserProps) {}

  /**
   * Factory method untuk merekonstruksi entity dari data yang SUDAH ADA
   * di database (dipanggil dari repository implementation).
   * Dipisah dari constructor supaya jelas: ini bukan "membuat user baru",
   * tapi "menghidupkan kembali" user yang sudah pernah tersimpan.
   */
  static reconstitute(props: UserProps): User {
    return new User(props);
  }

  /**
   * Factory method untuk membuat User BARU (belum pernah ada di DB).
   * `id`, `createdAt`, `updatedAt` sengaja tidak diminta di sini —
   * itu tanggung jawab database (defaultRandom/defaultNow), bukan domain.
   * Repository yang akan generate/isi nilai tersebut setelah insert.
   */
  static create(props: {
    email: string;
    username: string;
    passwordHash: string;
  }): User {
    return new User({
      id: "", // placeholder, di-isi repository setelah insert
      email: props.email,
      username: props.username,
      passwordHash: props.passwordHash,
      isActive: true,
      isEmailVerified: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
    });
  }

  // ── Getters — akses read-only ke properti, tidak boleh diubah dari luar sembarangan ──
  get id(): string {
    return this.props.id;
  }
  get email(): string {
    return this.props.email;
  }
  get username(): string {
    return this.props.username;
  }
  get passwordHash(): string {
    return this.props.passwordHash;
  }
  get isActive(): boolean {
    return this.props.isActive;
  }
  get isEmailVerified(): boolean {
    return this.props.isEmailVerified;
  }
  get createdAt(): Date {
    return this.props.createdAt;
  }
  get updatedAt(): Date {
    return this.props.updatedAt;
  }
  get deletedAt(): Date | null {
    return this.props.deletedAt;
  }

  // ── Business rules — inilah alasan kenapa kita bikin class, bukan cuma type ──

  /**
   * Aturan bisnis: user boleh login kalau aktif, belum dihapus (soft delete).
   * Kenapa logic ini di domain, bukan di use-case langsung?
   * Supaya aturan "apa itu user yang bisa login" konsisten dipakai
   * di mana saja (login, refresh token, dsb), tidak terpisah-pisah.
   */
  canLogin(): boolean {
    return this.props.isActive && this.props.deletedAt === null;
  }

  isSoftDeleted(): boolean {
    return this.props.deletedAt !== null;
  }

  /**
   * Dipanggil use-case setelah verifikasi password berhasil & mau
   * update passwordHash (change password). Entity yang jaga konsistensi
   * `updatedAt` ikut berubah setiap kali props berubah.
   */
  changePassword(newPasswordHash: string): void {
    this.props.passwordHash = newPasswordHash;
    this.props.updatedAt = new Date();
  }

  deactivate(): void {
    this.props.isActive = false;
    this.props.updatedAt = new Date();
  }

  markEmailAsVerified(): void {
    this.props.isEmailVerified = true;
    this.props.updatedAt = new Date();
  }

  /**
   * Dipakai repository implementation untuk assign id hasil insert DB
   * ke instance yang baru dibuat via `create()`.
   */
  assignId(id: string): void {
    this.props.id = id;
  }

  toProps(): UserProps {
    return { ...this.props };
  }
}
