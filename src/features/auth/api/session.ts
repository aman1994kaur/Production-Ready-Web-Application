/**
 * SESSION LIFECYCLE: log in, log out, renew tokens, restore after reload.
 * ----------------------------------------------------------------------
 * This is the ONLY file that saves tokens and updates the session store, which makes the
 * login flow easy to follow:
 *
 *   login()          → call the API, save tokens, mark the user as signed in
 *   logout()         → tell the API, forget tokens, mark as signed out
 *   refreshTokens()  → swap the refresh token for fresh tokens (used when a request gets 401)
 *   restoreSession() → on app start, try refreshTokens() so a page reload keeps you signed in
 *   initAuth()       → connect refreshTokens() to the HTTP client (called once at startup)
 */
import { registerAuthHandlers, tokenStorage } from '@/lib/api';
import { useSessionStore } from '../model/sessionStore';
import type { AuthResponse, LoginRequest, User } from '../model/types';
import { authApi } from './authApi';

// `useSessionStore.getState()` reads the store outside React components.
const session = () => useSessionStore.getState();

function saveTokens(response: AuthResponse): void {
  tokenStorage.setTokens({
    accessToken: response.accessToken,
    refreshToken: response.refreshToken,
  });
}

export async function login(credentials: LoginRequest): Promise<User> {
  const response = await authApi.login(credentials); // throws ApiError if the password is wrong
  saveTokens(response);
  session().setAuthenticated(response.user);
  return response.user;
}

export async function logout(): Promise<void> {
  const refreshToken = tokenStorage.getRefreshToken();
  try {
    if (refreshToken) await authApi.logout({ refreshToken });
  } catch {
    // Even if the server can't be reached, we still sign out locally.
  } finally {
    // `finally` always runs, whether the try succeeded or failed.
    tokenStorage.clear();
    session().setAnonymous();
  }
}

/** Returns true if we got new tokens, false if the user must sign in again. */
export async function refreshTokens(): Promise<boolean> {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) return false;
  try {
    const response = await authApi.refresh({ refreshToken });
    saveTokens(response);
    session().setAuthenticated(response.user);
    return true;
  } catch {
    return false;
  }
}

/** Called by the HTTP client when a token could not be renewed. */
function handleSessionExpired(): void {
  const wasSignedIn = session().status === 'authenticated';
  tokenStorage.clear();
  session().setAnonymous(wasSignedIn); // the login page will say "Your session expired"
}

// React may call restoreSession() twice in development (StrictMode). We remember the first
// call's promise and return it again, so the refresh request is only sent once.
let restoreInProgress: Promise<void> | null = null;

export function restoreSession(): Promise<void> {
  if (!restoreInProgress) {
    restoreInProgress = refreshTokens().then((ok) => {
      if (!ok) {
        tokenStorage.clear();
        session().setAnonymous();
      }
    });
  }
  return restoreInProgress;
}

export function initAuth(): void {
  registerAuthHandlers({ refresh: refreshTokens, onSessionExpired: handleSessionExpired });
}

/** Used by tests only: start every test signed out with a clean slate. */
export function resetAuthForTests(): void {
  restoreInProgress = null;
  tokenStorage.clear();
  useSessionStore.setState({ status: 'unknown', user: null, expired: false });
}
