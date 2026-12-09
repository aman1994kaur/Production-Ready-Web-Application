/**
 * SHAPES OF API RESPONSES
 * -----------------------
 * These TypeScript "interfaces" describe the JSON that the backend sends back.
 * They don't exist at runtime; they only help the editor and compiler catch mistakes.
 *
 * Our agreed format (see docs/api-contracts.md):
 *   Success:  { "data": ..., "meta": { page, pageSize, totalItems, totalPages } }
 *   Failure:  { "error": { "code": "...", "message": "...", "details": { field: ["msg"] } } }
 */

/** Information about which page of a list we received. Only list endpoints send it. */
export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

/** Validation messages per form field, e.g. { sku: ['This SKU is already in use'] }. */
export type FieldErrors = Record<string, string[]>;

/** The JSON body the backend sends when something goes wrong. */
export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: FieldErrors; // the "?" means this property is optional
  };
}

/** What our code works with after receiving a page of a list: the items plus page info. */
export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}

/** Sort direction: ascending (A→Z, 1→9) or descending. */
export type SortOrder = 'asc' | 'desc';

/** Values allowed in a URL query string such as ?page=2&search=desk */
export type QueryParams = Record<string, string | number | boolean | undefined>;
