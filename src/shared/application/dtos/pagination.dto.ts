import { PaginationQuery } from "../../presentation/validators/common.validator";
import { PaginationMeta } from "../../presentation/utils/api-response";

/**
 * Parameter yang diterima repository/use-case untuk query list.
 * Reuse tipe dari hasil parse Zod supaya tidak duplikasi definisi.
 */
export type PaginationParams = PaginationQuery;

/**
 * Bentuk hasil generik dari use-case yang me-return list + info pagination.
 * Controller tinggal pass `items` & `meta` ini ke `ApiResponse.paginated()`.
 */
export interface PaginatedResult<T> {
  items: T[];
  meta: PaginationMeta;
}

/**
 * Helper untuk menghitung meta pagination dari total data & param yang dipakai.
 * Dipanggil di repository setelah COUNT query.
 */
export const buildPaginationMeta = (
  totalItems: number,
  page: number,
  limit: number,
): PaginationMeta => {
  return {
    page,
    limit,
    totalItems,
    totalPages: Math.ceil(totalItems / limit) || 1,
  };
};
