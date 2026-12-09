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
