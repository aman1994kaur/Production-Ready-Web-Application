/**
 * MOCK AUTH ENDPOINTS: /auth/login, /auth/refresh, /auth/logout, /auth/me.
 * MSW calls the matching function whenever the app sends one of these requests,
 * and returns our fake response instead of going to a real server.
 * `await delay()` adds a realistic pause in the browser (instant in tests).
 */
import { delay, http } from 'msw';
import type { LoginRequest, RefreshRequest } from '@/features/auth/model/types';
import { issueTokens, userFromRequest } from '../auth';
import { MOCK_PASSWORD } from '../data/seed';
import { db, saveDb } from '../db';
import { api, fail, ok } from '../utils';

export const authHandlers = [
  http.post(api('/auth/login'), async ({ request }) => {
    await delay();
    const body = (await request.json()) as Partial<LoginRequest>;
    const user = db.users.find((u) => u.email === body.email?.toLowerCase());
    if (!user || body.password !== MOCK_PASSWORD) {
      return fail(401, 'INVALID_CREDENTIALS', 'Incorrect email or password.');
    }
    return ok({ ...issueTokens(user.id), user });
  }),

  http.post(api('/auth/refresh'), async ({ request }) => {
    await delay(150);
    const { refreshToken = '' } = (await request.json()) as Partial<RefreshRequest>;
    const userId = db.refreshTokens.get(refreshToken);
    const user = db.users.find((u) => u.id === userId);
    if (!user) return fail(401, 'INVALID_REFRESH_TOKEN', 'Session expired.');
    db.refreshTokens.delete(refreshToken); // rotation: each refresh token is single-use
    return ok({ ...issueTokens(user.id), user });
  }),

  http.post(api('/auth/logout'), async ({ request }) => {
    const { refreshToken = '' } = (await request
      .json()
      .catch(() => ({}))) as Partial<RefreshRequest>;
    db.refreshTokens.delete(refreshToken);
    saveDb();
    return new Response(null, { status: 204 });
  }),

  http.get(api('/auth/me'), async ({ request }) => {
    await delay();
    const user = userFromRequest(request);
    return user ? ok(user) : fail(401, 'UNAUTHORIZED', 'Authentication required.');
  }),
];
