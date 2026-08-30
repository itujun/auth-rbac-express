export interface ProfileProps {
  id: string;
  userId: string;
  fullName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  phoneNumber: string | null;
  address: string | null;
  gender: string | null;
  birthDate: string | null; // disimpan sebagai date string (YYYY-MM-DD)
  createdAt: Date;
  updatedAt: Date;
}

export class Profile {
  private constructor(private props: ProfileProps) {}

  static reconstitute(props: ProfileProps): Profile {
    return new Profile(props);
  }

  /**
   * Dipanggil saat user pertama kali punya profile (auto-provisioned
   * di GetProfileUseCase kalau belum ada baris profile untuk user ini).
   * Semua field personal sengaja kosong (null) — user isi belakangan
   * lewat update-profile.
   */
  static createEmpty(userId: string): Profile {
    return new Profile({
      id: "",
      userId,
      fullName: null,
      avatarUrl: null,
      bio: null,
      phoneNumber: null,
      address: null,
      gender: null,
      birthDate: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  get id(): string {
    return this.props.id;
  }
  get userId(): string {
    return this.props.userId;
  }
  get fullName(): string | null {
    return this.props.fullName;
  }
  get avatarUrl(): string | null {
    return this.props.avatarUrl;
  }
  get bio(): string | null {
    return this.props.bio;
  }
  get phoneNumber(): string | null {
    return this.props.phoneNumber;
  }
  get address(): string | null {
    return this.props.address;
  }
  get gender(): string | null {
    return this.props.gender;
  }
  get birthDate(): string | null {
    return this.props.birthDate;
  }
  get createdAt(): Date {
    return this.props.createdAt;
  }
  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  assignId(id: string): void {
    this.props.id = id;
  }

  /**
   * Aturan bisnis: kalau user belum pernah upload avatar, tampilkan
   * default avatar. Method ini yang dipanggil di DTO response, BUKAN
   * `avatarUrl` mentah — supaya aturan fallback ini konsisten di semua
   * tempat yang menampilkan avatar (profile sendiri, list user di modul
   * role/permission nanti, dsb).
   */
  getAvatarUrlOrDefault(defaultAvatarUrl: string): string {
    return this.props.avatarUrl ?? defaultAvatarUrl;
  }

  updateDetails(details: {
    fullName?: string | null;
    bio?: string | null;
    phoneNumber?: string | null;
    address?: string | null;
    gender?: string | null;
    birthDate?: string | null;
  }): void {
    // Pattern `!== undefined`: field yang memang tidak dikirim di request
    // (undefined) TIDAK menimpa nilai lama. Field yang dikirim eksplisit
    // `null` (misal user mau mengosongkan bio) TETAP diproses.
    if (details.fullName !== undefined) this.props.fullName = details.fullName;
    if (details.bio !== undefined) this.props.bio = details.bio;
    if (details.phoneNumber !== undefined)
      this.props.phoneNumber = details.phoneNumber;
    if (details.address !== undefined) this.props.address = details.address;
    if (details.gender !== undefined) this.props.gender = details.gender;
    if (details.birthDate !== undefined)
      this.props.birthDate = details.birthDate;
    this.props.updatedAt = new Date();
  }

  updateAvatarUrl(newAvatarUrl: string): void {
    this.props.avatarUrl = newAvatarUrl;
    this.props.updatedAt = new Date();
  }

  toProps(): ProfileProps {
    return { ...this.props };
  }
}
