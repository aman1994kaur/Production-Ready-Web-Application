/**
 * Wire-level contracts shared by every endpoint. See docs/api-contracts.md.
 *
 * Success:  { "data": T, "meta"?: PaginationMeta }
 * Failure:  { "error": { "code": string, "message": string, "details"?: FieldErrors } }
 */

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface ApiSuccessEnvelope<T> {
  data: T;
  meta?: PaginationMeta;
}

/** Field name → list of messages, as returned by backend validation. */
export type FieldErrors = Record<string, string[]>;

export interface ApiErrorEnvelope {
  error: {
    code: string;
    message: string;
    details?: FieldErrors;
  };
}

export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}

export type SortOrder = 'asc' | 'desc';

export type QueryParams = Record<string, string | number | boolean | null | undefined>;
