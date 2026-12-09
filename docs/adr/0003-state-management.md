# 0003 — Server state in React Query; minimal client state

**Status:** accepted

**Decision.**

- **Server state** (anything the backend owns): TanStack Query. Caching, deduplication,
  background refresh, retries and cancellation come for free.
- **URL state** (filters, sort, page): `useSearchParams`, so views are shareable and survive reload.
- **Global client state**: Zustand, used only for the session (`sessionStore`) and toasts.
- **Local UI state**: `useState` in the component that owns it.

**Consequences.** No hand-written reducers caching API responses, and no prop drilling for the
session. Redux was rejected as unnecessary for this amount of client state.
Retries are limited to transient errors (`ApiError.isRetryable`); 4xx errors fail fast.
