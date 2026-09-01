export interface RoleProps {
  id: string;
  name: string;
  description: string | null;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export class Role {
  private constructor(private props: RoleProps) {}

  static reconstitute(props: RoleProps): Role {
    return new Role(props);
  }

  static create(props: {
    name: string;
    description?: string | null;
    isDefault?: boolean;
  }): Role {
    return new Role({
      id: "",
      name: props.name,
      description: props.description ?? null,
      isDefault: props.isDefault ?? false,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
    });
  }

  get id(): string {
    return this.props.id;
  }
  get name(): string {
    return this.props.name;
  }
  get description(): string | null {
    return this.props.description;
  }
  get isDefault(): boolean {
    return this.props.isDefault;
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

  assignId(id: string): void {
    this.props.id = id;
  }

  /**
   * Aturan bisnis: role yang ditandai `isDefault` (di-assign otomatis ke
   * user baru saat register) TIDAK BOLEH dihapus — kalau dihapus, proses
   * register akan gagal diam-diam (assignDefaultRole tidak ketemu role).
   * Use-case yang memanggil `assertDeletable()` dan menerjemahkannya jadi
   * HTTP error yang sesuai (ForbiddenError/ConflictError).
   */
  isDeletable(): boolean {
    return !this.props.isDefault;
  }

  update(details: {
    name?: string;
    description?: string | null;
    isDefault?: boolean;
  }): void {
    if (details.name !== undefined) this.props.name = details.name;
    if (details.description !== undefined)
      this.props.description = details.description;
    if (details.isDefault !== undefined)
      this.props.isDefault = details.isDefault;
    this.props.updatedAt = new Date();
  }

  markAsDeleted(): void {
    this.props.deletedAt = new Date();
    this.props.updatedAt = new Date();
  }

  toProps(): RoleProps {
    return { ...this.props };
  }
}
