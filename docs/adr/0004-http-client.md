# 0004 — One HTTP client, normalised responses and errors

**Status:** accepted

**Decision.** All requests go through `lib/api/httpClient.ts` (a thin `fetch` wrapper, no axios). It:

- resolves paths against `VITE_API_BASE_URL`;
- serialises query params, dropping empty values;
- attaches the bearer token and handles `401` with a single shared refresh;
- applies a timeout and honours React Query's abort signal;
- unwraps `{ data, meta }` envelopes (bare payloads are accepted too);
- turns every failure (HTTP, network, timeout, bad JSON, contract mismatch) into an `ApiError`
  with `status`, `code`, `message` and optional field `details`;
- optionally validates the payload with a Zod schema, so contract drift shows up as one clear
  error instead of `undefined` deep in a component.

**Consequences.** UI code handles exactly one error type. Swapping the mock for the real backend
is a matter of changing `VITE_API_BASE_URL`. Auth behaviour is injected
(`registerAuthHandlers`), so `lib` has no dependency on the auth feature.
