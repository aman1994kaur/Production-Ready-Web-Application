/**
 * AUTH ENDPOINTS: one function per backend URL.
 * Each passes a schema, so the HTTP client checks the response has the shape we expect.
 * `auth: false` → don't send a token (we don't have a valid one yet when logging in).
 */
import { http } from '@/lib/api';
import {
  authResponseSchema,
  userSchema,
  type AuthResponse,
  type LoginRequest,
  type RefreshRequest,
  type User,
} from '../model/types';

export const authApi = {
  login: (body: LoginRequest): Promise<AuthResponse> =>
    http.post('/auth/login', body, { auth: false, schema: authResponseSchema }),

  refresh: (body: RefreshRequest): Promise<AuthResponse> =>
    http.post('/auth/refresh', body, { auth: false, schema: authResponseSchema }),

  logout: (body: RefreshRequest): Promise<void> => http.post('/auth/logout', body),

  me: (): Promise<User> => http.get('/auth/me', { schema: userSchema }),
};
