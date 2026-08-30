import { randomUUID } from "crypto";

export interface RefreshTokenProps {
  id: string;
  userId: string;
  tokenHash: string;
  familyId: string;
  isRevoked: boolean;
  revokedAt: Date | null;
  replacedById: string | null;
  userAgent: string | null;
  ipAddress: string | null;
  expiresAt: Date;
  createdAt: Date;
}

export class RefreshToken {
  private constructor(private props: RefreshTokenProps) {}

  static reconstitute(props: RefreshTokenProps): RefreshToken {
    return new RefreshToken(props);
  }

  /**
   * Membuat refresh token BARU di awal sesi login (belum pernah rotate).
   * `familyId` di-generate baru — ini "nama keluarga" untuk seluruh
   * rangkaian rotasi token dalam SATU sesi login. Setiap kali token
   * di-refresh, token baru mewarisi `familyId` yang sama (lihat `rotate()`).
   */
  static createNew(props: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
    userAgent: string | null;
    ipAddress: string | null;
  }): RefreshToken {
    return new RefreshToken({
      id: "",
      userId: props.userId,
      tokenHash: props.tokenHash,
      familyId: randomUUID(),
      isRevoked: false,
      revokedAt: null,
      replacedById: null,
      userAgent: props.userAgent,
      ipAddress: props.ipAddress,
      expiresAt: props.expiresAt,
      createdAt: new Date(),
    });
  }

  get id(): string {
    return this.props.id;
  }
  get userId(): string {
    return this.props.userId;
  }
  get tokenHash(): string {
    return this.props.tokenHash;
  }
  get familyId(): string {
    return this.props.familyId;
  }
  get isRevoked(): boolean {
    return this.props.isRevoked;
  }
  get replacedById(): string | null {
    return this.props.replacedById;
  }
  get expiresAt(): Date {
    return this.props.expiresAt;
  }
  get userAgent(): string | null {
    return this.props.userAgent;
  }
  get ipAddress(): string | null {
    return this.props.ipAddress;
  }

  assignId(id: string): void {
    this.props.id = id;
  }

  isExpired(): boolean {
    return this.props.expiresAt.getTime() < Date.now();
  }

  /**
   * Aturan bisnis inti: token valid untuk dipakai HANYA kalau
   * belum di-revoke DAN belum expired. Dipanggil use-case refresh-token
   * sebelum memproses rotasi.
   */
  isValid(): boolean {
    return !this.props.isRevoked && !this.isExpired();
  }

  markAsRevoked(): void {
    this.props.isRevoked = true;
    this.props.revokedAt = new Date();
  }

  /**
   * Menandai token ini sudah "digantikan" oleh token baru hasil rotasi.
   * Dipanggil bersamaan dengan `markAsRevoked()` — token lama tetap
   * tercatat REVOKED, tapi kita simpan juga siapa penggantinya untuk
   * keperluan audit/tracing rantai rotasi.
   */
  markAsReplacedBy(newTokenId: string): void {
    this.props.replacedById = newTokenId;
    this.markAsRevoked();
  }

  /**
   * Membuat generasi BARU dari token ini sebagai bagian dari rotasi
   * (dipanggil use-case refresh-token). `familyId` DIWARISKAN dari token
   * lama — ini kunci reuse detection: kalau nanti ada request refresh
   * pakai token lama yang SUDAH di-revoke, kita tahu harus revoke
   * SELURUH family ini (indikasi token dicuri & dipakai 2 pihak berbeda).
   */
  rotate(props: {
    tokenHash: string;
    expiresAt: Date;
    userAgent: string | null;
    ipAddress: string | null;
  }): RefreshToken {
    return new RefreshToken({
      id: "",
      userId: this.props.userId,
      tokenHash: props.tokenHash,
      familyId: this.props.familyId, // <- diwariskan, bukan generate baru
      isRevoked: false,
      revokedAt: null,
      replacedById: null,
      userAgent: props.userAgent,
      ipAddress: props.ipAddress,
      expiresAt: props.expiresAt,
      createdAt: new Date(),
    });
  }

  toProps(): RefreshTokenProps {
    return { ...this.props };
  }
}
