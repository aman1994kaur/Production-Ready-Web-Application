/**
 * The "front door" of the API folder. Other files import from '@/lib/api'
 * instead of reaching into individual files, so we can reorganise this folder freely.
 */
export { http, registerAuthHandlers } from './httpClient';
export { ApiError, isApiError, getErrorMessage } from './apiError';
export { tokenStorage } from './tokenStorage';
export { apiUrl } from './url';
export type {
  FieldErrors,
  ApiErrorBody,
  Paginated,
  PaginationMeta,
  QueryParams,
  SortOrder,
} from './types';
