import { z } from 'zod';

export const ROLES = ['admin', 'manager', 'viewer'] as const;
export type Role = (typeof ROLES)[number];

/** Contract: GET /auth/me, and `user` in login/refresh responses. */
export const userSchema = z.object({
  id: z.string(),
  email: z.email(),
  name: z.string(),
  role: z.enum(ROLES),
});
export type User = z.infer<typeof userSchema>;

/** Contract: POST /auth/login and POST /auth/refresh response body (`data`). */
export const authResponseSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  /** Access-token lifetime in seconds. */
  expiresIn: z.number().int().positive(),
  user: userSchema,
});
export type AuthResponse = z.infer<typeof authResponseSchema>;

/** Contract: POST /auth/login request body. */
export interface LoginRequest {
  email: string;
  password: string;
}

/** Contract: POST /auth/refresh and POST /auth/logout request body. */
export interface RefreshRequest {
  refreshToken: string;
}

export const loginFormSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').pipe(z.email('Enter a valid email address')),
  password: z.string().min(1, 'Password is required'),
});
export type LoginFormValues = z.infer<typeof loginFormSchema>;
