import { Response } from "express";

/**
 * Standard response envelope. Semua endpoint HARUS pakai format ini,
 * baik sukses maupun error, supaya frontend punya kontrak yang konsisten
 * dan tidak perlu menebak-nebak bentuk response tiap endpoint.
 */
export interface ApiSuccessBody<T> {
  success: true;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorBody {
  success: false;
  message: string;
  error: {
    code: string;
    details?: unknown;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export class ApiResponse {
  /**
   * Response sukses generik. Dipakai untuk create/update/delete/get single resource.
   */
  static success<T>(
    res: Response,
    data: T,
    message = "Berhasil",
    statusCode = 200,
  ): Response {
    const body: ApiSuccessBody<T> = {
      success: true,
      message,
      data,
    };
    return res.status(statusCode).json(body);
  }

  /**
   * Response sukses khusus 201 Created, shortcut biar controller lebih ringkas.
   */
  static created<T>(
    res: Response,
    data: T,
    message = "Berhasil dibuat",
  ): Response {
    return this.success(res, data, message, 201);
  }

  /**
   * Response sukses tanpa body, untuk aksi seperti delete/logout.
   */
  static noContent(res: Response): Response {
    return res.status(204).send();
  }

  /**
   * Response sukses dengan data list + meta pagination.
   */
  static paginated<T>(
    res: Response,
    items: T[],
    meta: PaginationMeta,
    message = "Berhasil",
  ): Response {
    const body: ApiSuccessBody<T[]> = {
      success: true,
      message,
      data: items,
      meta,
    };
    return res.status(200).json(body);
  }

  /**
   * Response error. Biasanya dipanggil dari error-handler middleware,
   * bukan langsung dari controller (lempar Error, biarkan middleware yang format).
   */
  static error(
    res: Response,
    statusCode: number,
    message: string,
    code: string,
    details?: unknown,
  ): Response {
    const body: ApiErrorBody = {
      success: false,
      message,
      error: { code, details },
    };
    return res.status(statusCode).json(body);
  }
}
