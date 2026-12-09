# 0006 — Mock Service Worker for the mock backend

**Status:** accepted

**Decision.** MSW intercepts `fetch` at the network level, in the browser (service worker) and in
Vitest (Node). The same handlers serve development, the demo build and tests. They implement the
contracts in `docs/api-contracts.md`, including auth, permissions, validation errors, pagination and
token rotation, backed by a deterministic in-memory DB (persisted to `localStorage` in the browser).

**Consequences.** Application code is identical with mocks on or off: no `if (mock)` branches,
no fake service classes. `VITE_ENABLE_MOCKS=false` (production) removes the mock code from the
bundle entirely. Tests exercise the real HTTP client and can override any endpoint with
`server.use(...)` to simulate failures.
