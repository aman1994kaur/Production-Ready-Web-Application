/**
 * AUTH TYPES AND SCHEMAS
 * ----------------------
 * Two kinds of definitions live here:
 *
 *  - TypeScript types (`interface`, `type`): only used while writing code, to catch mistakes.
 *  - Zod schemas (`z.object(...)`): real objects that check data while the app RUNS.
 *    We use them to check (a) what the server sends us and (b) what the user typed in forms.
 *
 * `z.infer<typeof schema>` creates the TypeScript type from a schema, so we write each shape once.
 */
import { z } from 'zod';

export const ROLES = ['admin', 'manager', 'viewer'] as const;
export type Role = (typeof ROLES)[number]; // = 'admin' | 'manager' | 'viewer'

/** A signed-in user, as returned by GET /auth/me. */
export const userSchema = z.object({
  id: z.string(),
  email: z.email(),
  name: z.string(),
  role: z.enum(ROLES),
});
export type User = z.infer<typeof userSchema>;

/** What POST /auth/login and POST /auth/refresh return. */
export const authResponseSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  expiresIn: z.number().int().positive(), // seconds until the access token expires
  user: userSchema,
});
export type AuthResponse = z.infer<typeof authResponseSchema>;

/** What we send to POST /auth/login. */
export interface LoginRequest {
  email: string;
  password: string;
}

/** What we send to POST /auth/refresh and POST /auth/logout. */
export interface RefreshRequest {
  refreshToken: string;
}

/** Rules for the login form. The messages are shown under the fields. */
export const loginFormSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').pipe(z.email('Enter a valid email address')),
  password: z.string().min(1, 'Password is required'),
});
export type LoginFormValues = z.infer<typeof loginFormSchema>;
