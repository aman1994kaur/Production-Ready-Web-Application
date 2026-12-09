import { HttpResponse } from 'msw';
import type { ApiErrorEnvelope, FieldErrors, PaginationMeta } from '@/lib/api';
import { apiUrl } from '@/lib/api';

/** Full URL pattern for a handler, built exactly like the real client builds request URLs. */
export const api = (path: string) => apiUrl(path);

export const ok = <T>(data: T, init?: { status?: number; meta?: PaginationMeta }) =>
  HttpResponse.json(init?.meta ? { data, meta: init.meta } : { data }, {
    status: init?.status ?? 200,
  });

export const fail = (status: number, code: string, message: string, details?: FieldErrors) =>
  HttpResponse.json<ApiErrorEnvelope>(
    { error: { code, message, ...(details && { details }) } },
    { status },
  );
