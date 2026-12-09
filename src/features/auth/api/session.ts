import { registerAuthHandlers, tokenStorage } from '@/lib/api';
import { useSessionStore } from '../model/sessionStore';
import type { AuthResponse, LoginRequest, User } from '../model/types';
import { authApi } from './authApi';

/**
 * Session lifecycle: the only place that writes tokens or the session store.
 * Components use the hooks in ../hooks, which call into here.
 */

function storeTokens(response: AuthResponse): void {
  tokenStorage.setTokens({
    accessToken: response.accessToken,
    refreshToken: response.refreshToken,
    expiresAt: Date.now() + response.expiresIn * 1000,
  });
}

export async function login(credentials: LoginRequest): Promise<User> {
  const response = await authApi.login(credentials);
  storeTokens(response);
  useSessionStore.getState().setAuthenticated(response.user);
  return response.user;
}

export async function logout(): Promise<void> {
  const refreshToken = tokenStorage.getRefreshToken();
  try {
    if (refreshToken) await authApi.logout({ refreshToken });
  } catch {
    // Logging out locally must succeed even if the server call fails.
  } finally {
    tokenStorage.clear();
    useSessionStore.getState().setAnonymous();
  }
}

export async function refreshTokens(): Promise<boolean> {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) return false;
  try {
    const response = await authApi.refresh({ refreshToken });
    storeTokens(response);
    useSessionStore.getState().setAuthenticated(response.user);
    return true;
  } catch {
    return false;
  }
}

function expireSession(): void {
  const wasAuthenticated = useSessionStore.getState().status === 'authenticated';
  tokenStorage.clear();
  useSessionStore.getState().setAnonymous({ expired: wasAuthenticated });
}

let restorePromise: Promise<void> | null = null;

/** Restores a session from the stored refresh token. Safe to call more than once. */
export function restoreSession(): Promise<void> {
  restorePromise ??= (async () => {
    const ok = await refreshTokens();
    if (!ok) {
      tokenStorage.clear();
      useSessionStore.getState().setAnonymous();
    }
  })();
  return restorePromise;
}

/** Wires the HTTP client's 401 handling to this module. Call once at startup. */
export function initAuth(): void {
  registerAuthHandlers({ refresh: refreshTokens, onSessionExpired: expireSession });
}

/** Test helper: forget the memoised restore so each test starts clean. */
export function resetAuthForTests(): void {
  restorePromise = null;
  tokenStorage.clear();
  useSessionStore.setState({ status: 'unknown', user: null, expired: false });
}
