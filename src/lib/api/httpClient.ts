import type { z } from 'zod';
import { env } from '@/config/env';
import { ApiError, codeForStatus, defaultMessageFor } from './apiError';
import { tokenStorage } from './tokenStorage';
import type { ApiErrorEnvelope, Paginated, PaginationMeta, QueryParams } from './types';
import { apiUrl, toSearchParams } from './url';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestOptions<T> {
  method?: HttpMethod;
  body?: unknown;
  query?: QueryParams;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  /** Attach the bearer token and attempt a refresh on 401. Default: true. */
  auth?: boolean;
  /** Optional runtime schema for `data`; catches contract drift between frontend and backend. */
  schema?: z.ZodType<T>;
  timeoutMs?: number;
}

interface NormalisedResponse<T> {
  data: T;
  meta?: PaginationMeta;
}

/**
 * Hooks the auth feature registers at startup. Keeping them injectable means this
 * module has no dependency on any feature, and tests can swap them freely.
 */
interface AuthHandlers {
  /** Obtain new tokens. Resolve true on success. */
  refresh: () => Promise<boolean>;
  /** Called when the session cannot be recovered (refresh failed). */
  onSessionExpired: () => void;
}

let authHandlers: AuthHandlers | null = null;
let inFlightRefresh: Promise<boolean> | null = null;

export function registerAuthHandlers(handlers: AuthHandlers | null): void {
  authHandlers = handlers;
}

/** Concurrent 401s share a single refresh call instead of stampeding the auth endpoint. */
function refreshOnce(): Promise<boolean> {
  if (!authHandlers) return Promise.resolve(false);
  inFlightRefresh ??= authHandlers.refresh().finally(() => {
    inFlightRefresh = null;
  });
  return inFlightRefresh;
}

function isErrorEnvelope(value: unknown): value is ApiErrorEnvelope {
  return (
    typeof value === 'object' &&
    value !== null &&
    'error' in value &&
    typeof (value as ApiErrorEnvelope).error?.message === 'string'
  );
}

async function parseBody(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined;
  const text = await response.text();
  if (!text) return undefined;
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('json')) return text;
  try {
    return JSON.parse(text);
  } catch {
    throw new ApiError({
      status: response.status,
      code: 'INVALID_RESPONSE',
      message: 'The server returned malformed JSON.',
    });
  }
}

function toApiError(response: Response, body: unknown): ApiError {
  if (isErrorEnvelope(body)) {
    return new ApiError({
      status: response.status,
      code: body.error.code || codeForStatus(response.status),
      message: body.error.message,
      details: body.error.details,
    });
  }
  const code = codeForStatus(response.status);
  return new ApiError({ status: response.status, code, message: defaultMessageFor(code) });
}

/** Accepts both `{ data, meta }` envelopes and bare payloads, so either backend style works. */
function unwrap<T>(body: unknown): NormalisedResponse<T> {
  if (typeof body === 'object' && body !== null && 'data' in body) {
    const { data, meta } = body as { data: T; meta?: PaginationMeta };
    return { data, meta };
  }
  return { data: body as T };
}

function validate<T>(data: unknown, schema: z.ZodType<T> | undefined, url: string): T {
  if (!schema) return data as T;
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  if (env.isDev)
    console.error(`[api] Response from ${url} does not match contract`, result.error.issues);
  throw new ApiError({
    status: 200,
    code: 'INVALID_RESPONSE',
    message: 'The server response was not in the expected format.',
  });
}

async function send<T>(
  path: string,
  options: RequestOptions<T>,
  isRetry: boolean,
): Promise<NormalisedResponse<T>> {
  const { method = 'GET', body, query, headers, signal, auth = true, schema } = options;
  const search = toSearchParams(query).toString();
  const url = apiUrl(path) + (search ? `?${search}` : '');

  const requestHeaders: Record<string, string> = { Accept: 'application/json', ...headers };
  if (body !== undefined) requestHeaders['Content-Type'] = 'application/json';
  const token = tokenStorage.getAccessToken();
  if (auth && token) requestHeaders.Authorization = `Bearer ${token}`;

  // Combine the caller's signal (e.g. React Query cancellation) with a timeout.
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, options.timeoutMs ?? env.apiTimeoutMs);
  const onCallerAbort = () => controller.abort();
  signal?.addEventListener('abort', onCallerAbort, { once: true });

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    if (timedOut)
      throw new ApiError({ status: 0, code: 'TIMEOUT', message: defaultMessageFor('TIMEOUT') });
    if (signal?.aborted)
      throw new ApiError({ status: 0, code: 'ABORTED', message: 'Request was cancelled.' });
    throw new ApiError({
      status: 0,
      code: 'NETWORK_ERROR',
      message: defaultMessageFor('NETWORK_ERROR'),
    });
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onCallerAbort);
  }

  if (response.status === 401 && auth && !isRetry) {
    const refreshed = await refreshOnce();
    if (refreshed) return send(path, options, true);
    authHandlers?.onSessionExpired();
  }

  const parsed = await parseBody(response);
  if (!response.ok) throw toApiError(response, parsed);

  const { data, meta } = unwrap<unknown>(parsed);
  return { data: validate(data, schema, url), meta };
}

function request<T>(path: string, options: RequestOptions<T> = {}) {
  return send<T>(path, options, false);
}

type Opts<T> = Omit<RequestOptions<T>, 'method' | 'body'>;

/** The only way feature code talks to the backend. */
export const http = {
  get: async <T>(path: string, opts?: Opts<T>) => (await request<T>(path, opts)).data,
  post: async <T>(path: string, body?: unknown, opts?: Opts<T>) =>
    (await request<T>(path, { ...opts, method: 'POST', body })).data,
  put: async <T>(path: string, body?: unknown, opts?: Opts<T>) =>
    (await request<T>(path, { ...opts, method: 'PUT', body })).data,
  patch: async <T>(path: string, body?: unknown, opts?: Opts<T>) =>
    (await request<T>(path, { ...opts, method: 'PATCH', body })).data,
  delete: async <T = void>(path: string, opts?: Opts<T>) =>
    (await request<T>(path, { ...opts, method: 'DELETE' })).data,
  /** GET a list endpoint that returns `{ data: T[], meta: PaginationMeta }`. */
  getPage: async <T>(path: string, opts?: Opts<T[]>): Promise<Paginated<T>> => {
    const { data, meta } = await request<T[]>(path, opts);
    if (!meta) {
      throw new ApiError({
        status: 200,
        code: 'INVALID_RESPONSE',
        message: 'Paginated response is missing pagination metadata.',
      });
    }
    return { items: data, meta };
  },
};
