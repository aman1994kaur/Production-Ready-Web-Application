/**
 * THE HTTP CLIENT: the ONLY place in the app that calls `fetch`.
 * ------------------------------------------------------------
 * Every feature (products, dashboard, auth...) talks to the backend through the small
 * `http` object exported at the bottom of this file:
 *
 *     const product = await http.get('/products/123');
 *     const created = await http.post('/products', { name: 'Desk', ... });
 *
 * Keeping this in one place means all requests behave the same way. For each request it:
 *   1. builds the full URL (base URL from the environment + path + query string)
 *   2. adds the login token in the "Authorization" header
 *   3. gives up after a timeout so the screen never waits forever
 *   4. if the server says 401 (token expired), gets a new token and tries once more
 *   5. turns any failure into an `ApiError` (see apiError.ts)
 *   6. unwraps the `{ data: ... }` envelope so callers receive just the data
 *   7. optionally checks the data has the shape we expect (a "schema")
 *
 * To connect the real backend you change VITE_API_BASE_URL. Nothing else in the app changes.
 */
import type { z } from 'zod';
import { env } from '@/config/env';
import { ApiError, codeForStatus, defaultMessageFor } from './apiError';
import { tokenStorage } from './tokenStorage';
import type { ApiErrorBody, Paginated, PaginationMeta, QueryParams } from './types';
import { apiUrl, toQueryString } from './url';

/** Extra options a caller can pass with a request. All are optional. */
export interface RequestOptions<T> {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown; // will be sent as JSON
  query?: QueryParams; // becomes ?key=value in the URL
  signal?: AbortSignal; // lets React Query cancel a request nobody needs any more
  auth?: boolean; // send the token? true by default; false for login/refresh
  schema?: z.ZodType<T>; // if given, the response data is checked against it
}

// ---------------------------------------------------------------------------
// Token refresh hooks
// ---------------------------------------------------------------------------
// This file must not depend on the "auth" feature (lower layers never import higher ones).
// So instead the auth feature *gives* us two functions at startup via `registerAuthHandlers`.

interface AuthHandlers {
  /** Try to get a new access token. Returns true if it worked. */
  refresh: () => Promise<boolean>;
  /** Called when we could not get a new token: the user must sign in again. */
  onSessionExpired: () => void;
}

let authHandlers: AuthHandlers | null = null;

export function registerAuthHandlers(handlers: AuthHandlers | null): void {
  authHandlers = handlers;
}

// If five requests fail with 401 at the same moment, we want ONE refresh call, not five.
// So we remember the refresh that is already running and let everyone wait for it.
let refreshInProgress: Promise<boolean> | null = null;

function refreshTokenOnce(): Promise<boolean> {
  if (!authHandlers) return Promise.resolve(false);
  if (!refreshInProgress) {
    refreshInProgress = authHandlers.refresh().finally(() => {
      refreshInProgress = null; // allow a new refresh next time
    });
  }
  return refreshInProgress;
}

// ---------------------------------------------------------------------------
// The main request function
// ---------------------------------------------------------------------------

interface ResponseData<T> {
  data: T;
  meta?: PaginationMeta;
}

async function request<T>(
  path: string,
  options: RequestOptions<T> = {},
  isRetry = false,
): Promise<ResponseData<T>> {
  const { method = 'GET', body, query, signal, auth = true, schema } = options;

  // 1. Build the URL.
  const queryString = toQueryString(query);
  const url = apiUrl(path) + (queryString ? `?${queryString}` : '');

  // 2. Build the headers.
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = tokenStorage.getAccessToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  // 3. Timeout: an AbortController can cancel a fetch. We cancel it after N milliseconds,
  //    and also if the caller's own signal (from React Query) is cancelled.
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, env.apiTimeoutMs);
  signal?.addEventListener('abort', () => controller.abort(), { once: true });

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    // `fetch` only throws when no response arrived at all.
    if (timedOut) throw new ApiError(0, 'TIMEOUT', defaultMessageFor('TIMEOUT'));
    if (signal?.aborted) throw new ApiError(0, 'ABORTED', 'Request was cancelled.');
    throw new ApiError(0, 'NETWORK_ERROR', defaultMessageFor('NETWORK_ERROR'));
  } finally {
    clearTimeout(timer);
  }

  // 4. Token expired? Get a new one and repeat the request once.
  if (response.status === 401 && auth && !isRetry) {
    const refreshed = await refreshTokenOnce();
    if (refreshed) return request(path, options, true);
    authHandlers?.onSessionExpired();
  }

  // Read the body as JSON (a "204 No Content" response has no body).
  const text = await response.text();
  let json: unknown = undefined;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = text; // not JSON; keep the raw text
    }
  }

  // 5. Any status outside 200–299 is an error.
  if (!response.ok) {
    const errorBody = json as Partial<ApiErrorBody> | undefined;
    if (errorBody?.error?.message) {
      // The backend sent our standard error format: use its code, message and field details.
      const { code, message, details } = errorBody.error;
      throw new ApiError(response.status, code || codeForStatus(response.status), message, details);
    }
    // Otherwise make up a sensible error from the status code.
    const code = codeForStatus(response.status);
    throw new ApiError(response.status, code, defaultMessageFor(code));
  }

  // 6. Unwrap { data, meta }. If the backend didn't use an envelope, use the body as it is.
  const hasEnvelope = typeof json === 'object' && json !== null && 'data' in json;
  const data = hasEnvelope ? (json as { data: unknown }).data : json;
  const meta = hasEnvelope ? (json as { meta?: PaginationMeta }).meta : undefined;

  // 7. Check the data has the shape we expect. If the backend changes a field name,
  //    we find out here with a clear message instead of a crash somewhere in the UI.
  if (schema) {
    const checked = schema.safeParse(data);
    if (!checked.success) {
      console.error(
        `[api] Response from ${url} does not match the expected shape`,
        checked.error.issues,
      );
      throw new ApiError(
        200,
        'INVALID_RESPONSE',
        'The server response was not in the expected format.',
      );
    }
    return { data: checked.data, meta };
  }
  return { data: data as T, meta };
}

// ---------------------------------------------------------------------------
// The public API: one short function per HTTP method.
// ---------------------------------------------------------------------------

type Options<T> = Omit<RequestOptions<T>, 'method' | 'body'>;

export const http = {
  get: async <T>(path: string, options?: Options<T>): Promise<T> =>
    (await request(path, options)).data,

  post: async <T>(path: string, body?: unknown, options?: Options<T>): Promise<T> =>
    (await request(path, { ...options, method: 'POST', body })).data,

  put: async <T>(path: string, body?: unknown, options?: Options<T>): Promise<T> =>
    (await request(path, { ...options, method: 'PUT', body })).data,

  delete: async <T = void>(path: string, options?: Options<T>): Promise<T> =>
    (await request(path, { ...options, method: 'DELETE' })).data,

  /** For list endpoints that return one page of items plus `meta`. */
  getPage: async <T>(path: string, options?: Options<T[]>): Promise<Paginated<T>> => {
    const { data, meta } = await request(path, options);
    if (!meta)
      throw new ApiError(200, 'INVALID_RESPONSE', 'The list response is missing page information.');
    return { items: data, meta };
  },
};
