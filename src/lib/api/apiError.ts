import type { FieldErrors } from './types';

export type ApiErrorCode =
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'ABORTED'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'VALIDATION_ERROR'
  | 'RATE_LIMITED'
  | 'SERVER_ERROR'
  | 'INVALID_RESPONSE'
  | 'UNKNOWN'
  // Backends may send domain-specific codes; keep the type open.
  | (string & {});

/** The single error type every caller of the API layer deals with. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly details?: FieldErrors;

  constructor(params: {
    status: number;
    code: ApiErrorCode;
    message: string;
    details?: FieldErrors;
  }) {
    super(params.message);
    this.name = 'ApiError';
    this.status = params.status;
    this.code = params.code;
    this.details = params.details;
  }

  get isUnauthorized() {
    return this.status === 401;
  }

  get isNotFound() {
    return this.status === 404;
  }

  /** Errors worth retrying automatically (transient, not caused by the request itself). */
  get isRetryable() {
    return ['NETWORK_ERROR', 'TIMEOUT', 'RATE_LIMITED', 'SERVER_ERROR'].includes(this.code);
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

const DEFAULT_CODES: Record<number, ApiErrorCode> = {
  400: 'VALIDATION_ERROR',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  408: 'TIMEOUT',
  409: 'CONFLICT',
  422: 'VALIDATION_ERROR',
  429: 'RATE_LIMITED',
};

const DEFAULT_MESSAGES: Partial<Record<ApiErrorCode, string>> = {
  NETWORK_ERROR: 'Unable to reach the server. Check your connection and try again.',
  TIMEOUT: 'The server took too long to respond. Please try again.',
  UNAUTHORIZED: 'Your session has expired. Please sign in again.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  NOT_FOUND: 'The requested resource was not found.',
  SERVER_ERROR: 'Something went wrong on our side. Please try again later.',
  RATE_LIMITED: 'Too many requests. Please wait a moment and try again.',
};

export function codeForStatus(status: number): ApiErrorCode {
  return DEFAULT_CODES[status] ?? (status >= 500 ? 'SERVER_ERROR' : 'UNKNOWN');
}

export function defaultMessageFor(code: ApiErrorCode): string {
  return DEFAULT_MESSAGES[code] ?? 'An unexpected error occurred.';
}

/** Human-readable message for any thrown value — use in UI error states. */
export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return defaultMessageFor('UNKNOWN');
}
