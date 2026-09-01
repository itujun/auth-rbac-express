export interface PermissionGroupProps {
  id: string;
  name: string;
  createdAt: Date;
}

/**
 * Entity ini lebih sederhana dari Permission — sengaja tidak punya
 * banyak business rule karena memang cuma berfungsi sebagai
 * "kategori/folder" untuk mengelompokkan permission di UI admin
 * (misal grup "user", "role", "profile", "permission").
 */
export class PermissionGroup {
  private constructor(private props: PermissionGroupProps) {}

  static reconstitute(props: PermissionGroupProps): PermissionGroup {
    return new PermissionGroup(props);
  }

  static create(props: { name: string }): PermissionGroup {
    return new PermissionGroup({
      id: "",
      name: props.name,
      createdAt: new Date(),
    });
  }

  get id(): string {
    return this.props.id;
  }
  get name(): string {
    return this.props.name;
  }
  get createdAt(): Date {
    return this.props.createdAt;
  }

  assignId(id: string): void {
    this.props.id = id;
  }

  toProps(): PermissionGroupProps {
    return { ...this.props };
  }
}
