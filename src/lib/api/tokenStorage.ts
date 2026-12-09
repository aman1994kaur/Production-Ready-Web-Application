/**
 * Token persistence, isolated behind one interface so the strategy can change
 * (e.g. to httpOnly cookies set by the backend) without touching callers.
 *
 * Current strategy:
 *  - access token: memory only (not readable by other tabs or persisted XSS payloads after reload)
 *  - refresh token: localStorage, so a page reload can silently restore the session
 */
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  /** Epoch milliseconds at which the access token expires. */
  expiresAt: number;
}

const REFRESH_KEY = 'stockpilot.refreshToken';

let accessToken: string | null = null;
let expiresAt = 0;

export const tokenStorage = {
  getAccessToken(): string | null {
    return accessToken;
  },
  getRefreshToken(): string | null {
    try {
      return localStorage.getItem(REFRESH_KEY);
    } catch {
      return null;
    }
  },
  /** True when the access token is missing or expires within `skewMs`. */
  isAccessTokenExpired(skewMs = 30_000): boolean {
    return !accessToken || Date.now() + skewMs >= expiresAt;
  },
  setTokens(tokens: AuthTokens): void {
    accessToken = tokens.accessToken;
    expiresAt = tokens.expiresAt;
    try {
      localStorage.setItem(REFRESH_KEY, tokens.refreshToken);
    } catch {
      // Storage may be unavailable (private mode); the session just won't survive a reload.
    }
  },
  clear(): void {
    accessToken = null;
    expiresAt = 0;
    try {
      localStorage.removeItem(REFRESH_KEY);
    } catch {
      /* ignore */
    }
  },
};
