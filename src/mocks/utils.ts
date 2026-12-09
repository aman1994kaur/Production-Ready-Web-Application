/**
 * Small helpers for writing mock handlers:
 *   api('/products')       → the full URL, built exactly like the real HTTP client builds it
 *   ok(data, { meta })     → a success response in our { data, meta } format
 *   fail(404, code, msg)   → an error response in our { error: {...} } format
 */
import { HttpResponse } from 'msw';
import type { ApiErrorBody, FieldErrors, PaginationMeta } from '@/lib/api';
import { apiUrl } from '@/lib/api';

/** Full URL pattern for a handler, built exactly like the real client builds request URLs. */
export const api = (path: string) => apiUrl(path);

export const ok = <T>(data: T, init?: { status?: number; meta?: PaginationMeta }) =>
  HttpResponse.json(init?.meta ? { data, meta: init.meta } : { data }, {
    status: init?.status ?? 200,
  });

export const fail = (status: number, code: string, message: string, details?: FieldErrors) =>
  HttpResponse.json<ApiErrorBody>(
    { error: { code, message, ...(details && { details }) } },
    { status },
  );
