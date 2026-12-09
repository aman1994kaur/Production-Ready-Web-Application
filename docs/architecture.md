# Architecture

## Layers

```
┌──────────────────────────────────────────────────────────────┐
│ app/          composition root: providers, routes, bootstrap  │
├──────────────────────────────────────────────────────────────┤
│ features/<x>/ pages → components → hooks → api → model        │
│               (public surface: features/<x>/index.ts)         │
├──────────────────────────────────────────────────────────────┤
│ components/   ui/ (design-system primitives), layout/         │
│ hooks/        generic hooks                                   │
├──────────────────────────────────────────────────────────────┤
│ lib/          api/ (HTTP client, errors, tokens), forms/,     │
│               query/, utils/ — no React components, no        │
│               knowledge of any feature                        │
│ config/       validated environment                           │
└──────────────────────────────────────────────────────────────┘
mocks/  MSW handlers + in-memory DB (dev, demo and tests only)
```

Dependencies point downwards only. `lib` never imports from `features`; features import each other
only through `index.ts` (ESLint `no-restricted-imports`).

Inside a feature:

| Folder        | Responsibility                                                   | React? |
| ------------- | ---------------------------------------------------------------- | ------ |
| `model/`      | Types, API contracts (Zod schemas), pure domain logic            | No     |
| `api/`        | Endpoint functions on top of `http`; query keys; session logic   | No     |
| `hooks/`      | React Query hooks, URL-state hooks — the glue between api and UI | Yes    |
| `components/` | Presentational/feature components; receive data via props/hooks  | Yes    |
| `pages/`      | Route screens: compose components, own page-level states         | Yes    |

## Data flow

```
Page ──uses──▶ hook (useProducts) ──queryFn──▶ productsApi.list ──▶ http.getPage ──▶ fetch
  ▲                     │                                                │
  └──── data/states ◀───┘ React Query cache ◀── validated, normalised ◀──┘
```

1. A page reads URL state (`useProductListParams`) and passes it to a query hook.
2. The hook calls the feature's api function; React Query caches by `productKeys.list(params)`.
3. `http` builds the URL from `VITE_API_BASE_URL`, attaches the token, handles timeouts and 401
   refresh, unwraps `{ data, meta }`, validates against the Zod schema and throws `ApiError` on failure.
4. Mutations invalidate the affected query keys; the UI re-renders from the cache.

## Decisions (ADRs)

See [`docs/adr`](./adr) for the reasoning behind each decision.

| #    | Decision                                                     |
| ---- | ------------------------------------------------------------ |
| 0001 | React + Vite + TypeScript SPA                                |
| 0002 | Feature-based folders with public `index.ts` per feature     |
| 0003 | React Query for server state, Zustand + URL for client state |
| 0004 | One HTTP client with envelope normalisation and `ApiError`   |
| 0005 | Token handling: memory access token, rotated refresh token   |
| 0006 | MSW for mocks in browser and tests                           |

## Assumptions

- The backend is a JSON REST API following [`api-contracts.md`](./api-contracts.md).
  If it differs, adapt `lib/api/httpClient.ts` (`unwrap`, `toApiError`) and the per-feature
  `api/*.ts` mappers; components and hooks stay unchanged.
- Auth is bearer-token based with refresh tokens. If the backend uses httpOnly cookies instead,
  only `lib/api/tokenStorage.ts` and `features/auth/api/session.ts` change (see ADR 0005).
- Prices are a single currency (USD) in major units.
- Server-side pagination, filtering and sorting.
- Role-based permissions are enforced by the backend; the frontend mirrors them for UX only.
