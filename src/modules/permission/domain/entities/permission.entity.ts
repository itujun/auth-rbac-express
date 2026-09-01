export interface PermissionProps {
  id: string;
  permissionGroupId: string;
  name: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class Permission {
  private constructor(private props: PermissionProps) {}

  static reconstitute(props: PermissionProps): Permission {
    return new Permission(props);
  }

  static create(props: {
    permissionGroupId: string;
    name: string;
    description?: string | null;
  }): Permission {
    return new Permission({
      id: "",
      permissionGroupId: props.permissionGroupId,
      name: props.name,
      description: props.description ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  get id(): string {
    return this.props.id;
  }
  get permissionGroupId(): string {
    return this.props.permissionGroupId;
  }
  get name(): string {
    return this.props.name;
  }
  get description(): string | null {
    return this.props.description;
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

  update(details: {
    permissionGroupId?: string;
    name?: string;
    description?: string | null;
  }): void {
    if (details.permissionGroupId !== undefined)
      this.props.permissionGroupId = details.permissionGroupId;
    if (details.name !== undefined) this.props.name = details.name;
    if (details.description !== undefined)
      this.props.description = details.description;
    this.props.updatedAt = new Date();
  }

  toProps(): PermissionProps {
    return { ...this.props };
  }
}
