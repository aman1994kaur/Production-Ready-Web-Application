/**
 * ONE ERROR TYPE FOR EVERY API PROBLEM
 * ------------------------------------
 * Many different things can go wrong with a request: no internet, a timeout, "not found",
 * "you are not allowed", invalid form data, a server crash...
 *
 * Instead of each screen handling all of those differently, the HTTP client converts every
 * failure into an `ApiError`. A screen then only needs to know:
 *   - error.message → a sentence we can show the user
 *   - error.status  → the HTTP status code (0 when the server was never reached)
 *   - error.code    → a short machine-readable name such as 'NOT_FOUND'
 *   - error.details → per-field validation messages (for forms)
 */
import type { FieldErrors } from './types';

export class ApiError extends Error {
  status: number;
  code: string;
  details?: FieldErrors;

  constructor(status: number, code: string, message: string, details?: FieldErrors) {
    super(message); // sets `this.message`
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }

  /** True for "404 Not Found". */
  get isNotFound(): boolean {
    return this.status === 404;
  }

  /**
   * True for temporary problems that might succeed if we simply try again
   * (no connection, timeout, too many requests, server error).
   * We never retry things like "404" or "invalid data": trying again won't change the answer.
   */
  get isRetryable(): boolean {
    return ['NETWORK_ERROR', 'TIMEOUT', 'RATE_LIMITED', 'SERVER_ERROR'].includes(this.code);
  }
}

/** A "type guard": inside `if (isApiError(x))`, TypeScript knows `x` is an ApiError. */
export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/** Picks a default error code from an HTTP status number. */
export function codeForStatus(status: number): string {
  switch (status) {
    case 400:
    case 422:
      return 'VALIDATION_ERROR';
    case 401:
      return 'UNAUTHORIZED';
    case 403:
      return 'FORBIDDEN';
    case 404:
      return 'NOT_FOUND';
    case 408:
      return 'TIMEOUT';
    case 409:
      return 'CONFLICT';
    case 429:
      return 'RATE_LIMITED';
    default:
      return status >= 500 ? 'SERVER_ERROR' : 'UNKNOWN';
  }
}

/** Friendly sentences to show when the backend didn't send its own message. */
const DEFAULT_MESSAGES: Record<string, string> = {
  NETWORK_ERROR: 'Unable to reach the server. Check your connection and try again.',
  TIMEOUT: 'The server took too long to respond. Please try again.',
  UNAUTHORIZED: 'Your session has expired. Please sign in again.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  NOT_FOUND: 'The requested resource was not found.',
  RATE_LIMITED: 'Too many requests. Please wait a moment and try again.',
  SERVER_ERROR: 'Something went wrong on our side. Please try again later.',
};

export function defaultMessageFor(code: string): string {
  return DEFAULT_MESSAGES[code] ?? 'An unexpected error occurred.';
}

/** Turns anything that was thrown into a message we can display. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return 'An unexpected error occurred.';
}
