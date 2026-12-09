/**
 * FAKE TOKENS for the mock API. A token looks like "mock.<userId>.<expiry>".
 * The frontend never reads inside tokens (a real backend's tokens are secret too); only this
 * mock server decodes them, to know which user is calling and whether the token has expired.
 */
import { db, nextId, saveDb } from './db';

/**
 * Mock token format: "mock.<userId>.<expiresAtMs>". Opaque to the frontend,
 * exactly as a real JWT should be treated (the client never decodes it).
 */
export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;

export function issueTokens(userId: string) {
  const accessToken = `mock.${userId}.${Date.now() + ACCESS_TOKEN_TTL_SECONDS * 1000}`;
  const refreshToken = nextId('rt');
  db.refreshTokens.set(refreshToken, userId);
  saveDb();
  return { accessToken, refreshToken, expiresIn: ACCESS_TOKEN_TTL_SECONDS };
}

export function userFromRequest(request: Request) {
  const header = request.headers.get('Authorization') ?? '';
  const match = /^Bearer mock\.([^.]+)\.(\d+)$/.exec(header);
  if (!match) return null;
  const [, userId, expiresAt] = match;
  if (Number(expiresAt) < Date.now()) return null;
  return db.users.find((u) => u.id === userId) ?? null;
}
