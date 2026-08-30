import { AppError } from "./app-error";

export class NotFoundError extends AppError {
  constructor(resource: string = "Resource", details?: unknown) {
    super(`${resource} tidak ditemukan`, 404, "NOT_FOUND", details);
  }
}
