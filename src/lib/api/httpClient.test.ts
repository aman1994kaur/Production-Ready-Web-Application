/**
 * Tests for the HTTP client. `server.use(...)` replaces a mock endpoint for one test,
 * so we can make the "server" return exactly the response (or failure) we want to check.
 */
import { http as mswHttp, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { server } from '@/mocks/server';
import { ApiError } from './apiError';
import { http, registerAuthHandlers } from './httpClient';
import { tokenStorage } from './tokenStorage';
import { apiUrl } from './url';

const url = apiUrl('/things');

describe('http client', () => {
  it('unwraps the { data } envelope', async () => {
    server.use(mswHttp.get(url, () => HttpResponse.json({ data: { id: 1 } })));
    await expect(http.get('/things')).resolves.toEqual({ id: 1 });
  });

  it('accepts bare (non-enveloped) payloads', async () => {
    server.use(mswHttp.get(url, () => HttpResponse.json([1, 2])));
    await expect(http.get('/things')).resolves.toEqual([1, 2]);
  });

  it('returns items and meta for paginated endpoints', async () => {
    const meta = { page: 2, pageSize: 10, totalItems: 11, totalPages: 2 };
    server.use(mswHttp.get(url, () => HttpResponse.json({ data: ['x'], meta })));
    await expect(http.getPage('/things')).resolves.toEqual({ items: ['x'], meta });
  });

  it('serialises query params and drops empty ones', async () => {
    let seen = '';
    server.use(
      mswHttp.get(url, ({ request }) => {
        seen = new URL(request.url).search;
        return HttpResponse.json({ data: null });
      }),
    );
    await http.get('/things', { query: { page: 1, search: '', status: undefined, q: 'a b' } });
    expect(seen).toBe('?page=1&q=a+b');
  });

  it('normalises error envelopes into ApiError with field details', async () => {
    server.use(
      mswHttp.post(url, () =>
        HttpResponse.json(
          {
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Bad input',
              details: { name: ['Too short'] },
            },
          },
          { status: 422 },
        ),
      ),
    );
    const error = await http.post('/things', {}).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 422,
      code: 'VALIDATION_ERROR',
      message: 'Bad input',
      details: { name: ['Too short'] },
    });
  });

  it('falls back to a status-based error when the body is not an envelope', async () => {
    server.use(mswHttp.get(url, () => new HttpResponse('oops', { status: 503 })));
    await expect(http.get('/things')).rejects.toMatchObject({
      status: 503,
      code: 'SERVER_ERROR',
      isRetryable: true,
    });
  });

  it('maps network failures to NETWORK_ERROR', async () => {
    server.use(mswHttp.get(url, () => HttpResponse.error()));
    await expect(http.get('/things')).rejects.toMatchObject({ status: 0, code: 'NETWORK_ERROR' });
  });

  it('rejects responses that break the declared contract', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    server.use(mswHttp.get(url, () => HttpResponse.json({ data: { id: 'not-a-number' } })));
    await expect(
      http.get('/things', { schema: z.object({ id: z.number() }) }),
    ).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
    });
  });

  it('attaches the bearer token unless auth is disabled', async () => {
    tokenStorage.setTokens({
      accessToken: 'abc',
      refreshToken: 'r',
    });
    const headers: (string | null)[] = [];
    server.use(
      mswHttp.get(url, ({ request }) => {
        headers.push(request.headers.get('Authorization'));
        return HttpResponse.json({ data: null });
      }),
    );
    await http.get('/things');
    await http.get('/things', { auth: false });
    expect(headers).toEqual(['Bearer abc', null]);
  });

  describe('401 handling', () => {
    it('refreshes once and retries, sharing the refresh across concurrent requests', async () => {
      const refresh = vi.fn(async () => {
        tokenStorage.setTokens({
          accessToken: 'fresh',
          refreshToken: 'r2',
        });
        return true;
      });
      registerAuthHandlers({ refresh, onSessionExpired: vi.fn() });
      server.use(
        mswHttp.get(url, ({ request }) =>
          request.headers.get('Authorization') === 'Bearer fresh'
            ? HttpResponse.json({ data: 'ok' })
            : HttpResponse.json(
                { error: { code: 'UNAUTHORIZED', message: 'no' } },
                { status: 401 },
              ),
        ),
      );

      const results = await Promise.all([
        http.get('/things'),
        http.get('/things'),
        http.get('/things'),
      ]);
      expect(results).toEqual(['ok', 'ok', 'ok']);
      expect(refresh).toHaveBeenCalledTimes(1);
    });

    it('expires the session when the refresh fails', async () => {
      const onSessionExpired = vi.fn();
      registerAuthHandlers({ refresh: async () => false, onSessionExpired });
      server.use(
        mswHttp.get(url, () =>
          HttpResponse.json({ error: { code: 'UNAUTHORIZED', message: 'no' } }, { status: 401 }),
        ),
      );

      await expect(http.get('/things')).rejects.toMatchObject({ status: 401 });
      expect(onSessionExpired).toHaveBeenCalledOnce();
    });
  });
});
