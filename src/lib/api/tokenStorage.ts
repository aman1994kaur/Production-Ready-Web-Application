/**
 * WHERE WE KEEP THE LOGIN TOKENS
 * ------------------------------
 * After logging in, the backend gives us two "tokens" (long random strings):
 *
 *  - accessToken:  sent with every request to prove who we are. Short-lived (e.g. 15 minutes).
 *  - refreshToken: used only to ask for a NEW access token when the old one expires.
 *
 * Where we store them:
 *  - accessToken  → in a normal JavaScript variable (memory). It disappears on page reload,
 *                   which is safer because it is never written to disk.
 *  - refreshToken → in the browser's localStorage, so that after a reload we can quietly
 *                   get a new access token and keep the user signed in.
 *
 * Everything goes through this small object, so if the backend later prefers secure
 * cookies instead, only this file needs to change. (See docs/adr/0005-token-handling.md.)
 */

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

const REFRESH_TOKEN_KEY = 'stockpilot.refreshToken';

// Module-level variable: shared by everyone who imports this file, reset on page reload.
let accessToken: string | null = null;

export const tokenStorage = {
  getAccessToken(): string | null {
    return accessToken;
  },

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },

  setTokens(tokens: AuthTokens): void {
    accessToken = tokens.accessToken;
    localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  },

  /** Forget both tokens (used on logout or when the session can't be renewed). */
  clear(): void {
    accessToken = null;
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
};
