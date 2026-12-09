# 0005 — Token handling

**Status:** accepted (revisit when the backend auth design is final)

**Decision.**

- Access token: memory only (`tokenStorage`). Never persisted.
- Refresh token: `localStorage`, rotated on every refresh, so a reload can restore the session.
- On app start, `restoreSession()` exchanges the refresh token for a new access token.
- On `401`, the client refreshes once (shared across concurrent requests) and retries; if that
  fails the session ends and the login page explains why.
- Route protection: `RequireAuth` (signed in) and `RequirePermission` (role-based) guards.

**Trade-off.** A refresh token in `localStorage` is readable by XSS. The preferred production setup
is an httpOnly, `SameSite=Strict` refresh cookie set by the backend; then `tokenStorage` stops
storing the refresh token and `/auth/refresh` is called with `credentials: 'include'`. That change
is isolated to `tokenStorage.ts` and `session.ts`.
