# StockPilot

[![CI](https://github.com/aman1994kaur/Production-Ready-Web-Application/actions/workflows/ci.yml/badge.svg)](https://github.com/aman1994kaur/Production-Ready-Web-Application/actions/workflows/ci.yml)

> **New to React or TypeScript?** Start with [docs/LEARNING_GUIDE.md](docs/LEARNING_GUIDE.md). Every source file also begins with a plain-English comment explaining what it does.

An inventory-management frontend: sign in, see stock health on a dashboard, and browse, search,
filter, create, edit and delete products. It runs today against a mock API (MSW) and is built to
switch to the real backend by changing one environment variable.

## Quick start

Requires Node **20.19+** (see `.nvmrc`).

```bash
npm install
npm run dev
```

Open http://localhost:5173 and sign in with a mock account (password `Password123!`):

| Email                    | Role    | Can                |
| ------------------------ | ------- | ------------------ |
| `admin@stockpilot.dev`   | admin   | everything         |
| `manager@stockpilot.dev` | manager | view, create, edit |
| `viewer@stockpilot.dev`  | viewer  | view only          |

Mock data persists in `localStorage`. Run `__resetMockDb()` in the browser console to restore it.

## Scripts

| Command                 | What it does                                                  |
| ----------------------- | ------------------------------------------------------------- |
| `npm run dev`           | Dev server with mock API (`.env.development`)                 |
| `npm run build`         | Type-check + production build (`.env.production`, no mocks)   |
| `npm run build:demo`    | Production build that ships the mock API (`.env.demo`)        |
| `npm run preview`       | Serve the last build locally                                  |
| `npm test`              | Run unit, component and journey tests once                    |
| `npm run test:watch`    | Tests in watch mode                                           |
| `npm run test:coverage` | Tests with coverage report in `coverage/`                     |
| `npm run e2e`           | Browser end-to-end tests (Playwright, desktop + mobile)       |
| `npm run lint`          | ESLint (TypeScript, React hooks, jsx-a11y, import boundaries) |
| `npm run format`        | Prettier (with Tailwind class sorting)                        |
| `npm run typecheck`     | `tsc --noEmit`                                                |
| `npm run validate`      | Everything CI runs: lint, format check, types, tests, build   |

## Environments

Vite loads `.env.<mode>`; put personal overrides in `.env.local` (git-ignored). Variables are
validated at startup by `src/config/env.ts`, so a misconfigured build fails immediately.

| Variable              | development        | test                           | demo      | production                              |
| --------------------- | ------------------ | ------------------------------ | --------- | --------------------------------------- |
| `VITE_API_BASE_URL`   | `/api/v1`          | `http://localhost:3000/api/v1` | `/api/v1` | `https://api.stockpilot.example.com/v1` |
| `VITE_ENABLE_MOCKS`   | `true`             | `false` (tests use MSW node)   | `true`    | `false`                                 |
| `VITE_API_TIMEOUT_MS` | `15000`            | `5000`                         | `15000`   | `15000`                                 |
| `VITE_APP_NAME`       | `StockPilot (dev)` | …                              | …         | `StockPilot`                            |

### Connecting the real backend

1. Point `VITE_API_BASE_URL` at it and set `VITE_ENABLE_MOCKS=false` (e.g. in `.env.local`).
2. Make sure it follows [`docs/api-contracts.md`](docs/api-contracts.md). Responses are validated
   against Zod schemas, so any mismatch shows up as a clear `INVALID_RESPONSE` error and a console
   message naming the endpoint and field.
3. If the backend differs from the contract, adapt only `src/lib/api/httpClient.ts`
   (envelope/error shape) or the feature's `api/*.ts` (field mapping). Components and hooks don't change.
4. For a dev server on another origin, either enable CORS on the backend or add a Vite proxy
   (`server.proxy` in `vite.config.ts`) and keep the base URL relative.

## Tech stack

| Concern            | Choice                                                                             |
| ------------------ | ---------------------------------------------------------------------------------- |
| UI                 | React 19, TypeScript (strict)                                                      |
| Build / dev        | Vite 8                                                                             |
| Routing            | React Router 7 (data router, lazy routes)                                          |
| Server state       | TanStack Query 5                                                                   |
| Client state       | Zustand 5 (session, toasts) + URL params                                           |
| Forms & validation | React Hook Form + Zod 4 (shared with API contracts)                                |
| Styling            | Tailwind CSS 4 with design tokens                                                  |
| Mock API           | MSW 2 (browser + Node)                                                             |
| Tests              | Vitest 4, Testing Library, jsdom                                                   |
| Quality            | ESLint 9 (typescript-eslint, react-hooks, jsx-a11y), Prettier, Husky + lint-staged |

## Architecture

Short version below; the full write-up, data-flow diagram and decision records are in
[`docs/architecture.md`](docs/architecture.md) and [`docs/adr/`](docs/adr).

```
src/
├── app/                 # composition root: providers, route table, query client, journey tests
├── config/env.ts        # validated environment
├── components/
│   ├── ui/              # design-system primitives: Button, fields, DataTable, Dialog, Pagination, toasts…
│   └── layout/          # AppLayout (sidebar, header, skip link), PageHeader
├── features/
│   ├── auth/            # login, session lifecycle, route guards, permissions
│   ├── dashboard/       # KPI cards, category breakdown, low-stock list
│   └── products/        # list (search/filter/sort/paginate), detail, create/edit, delete
│       ├── model/       #   types + Zod contracts, form schema, domain logic (stock levels)
│       ├── api/         #   endpoint functions, query keys
│       ├── hooks/       #   React Query hooks, URL list-state hook
│       ├── components/  #   ProductTable, ProductFilters, ProductForm, badges
│       ├── pages/       #   route screens
│       └── index.ts     #   the feature's public API
├── hooks/               # generic hooks (debounce, document title)
├── lib/
│   ├── api/             # HTTP client, ApiError, token storage, URL helpers, wire types
│   ├── forms/           # map server field errors onto forms
│   ├── query/           # cross-feature query keys
│   └── utils/           # formatting, class names, search-param parsing
├── mocks/               # MSW handlers, in-memory DB, seed data
├── pages/               # app-level pages (404, route error boundary)
└── test/                # test setup and render helpers
```

Key points:

- **Layering**: `pages → components → hooks → api → lib/api`. `lib` knows nothing about features;
  features talk to each other only via `index.ts` (enforced by ESLint).
- **State**: server data in React Query; filters/sort/page in the URL; only the session and toasts
  in a global store.
- **API layer**: one client that adds auth, timeouts and token refresh, normalises responses
  and errors into `ApiError`, and validates payloads against the contract.
- **Every screen handles all four states**: skeletons while loading, an error view with retry,
  an empty state (with different copy when filters are active), and the data.
- **Auth**: access token in memory, rotating refresh token, silent refresh on 401, session restore on
  reload, `RequireAuth` / `RequirePermission` route guards, and permission-aware UI.

## Quality

### Testing

47 Vitest tests (~84% line coverage) plus 10 Playwright browser tests, in five layers:

- **Unit**: HTTP client (envelopes, errors, 401 refresh and de-duplication, contract validation,
  network failures), domain logic, form schema, permissions, utilities.
- **Component**: `ProductsPage` (loading → data, debounced search to URL, sorting with `aria-sort`,
  empty and error states with retry, role-based actions) and `ProductForm` (validation messages
  linked via `aria-describedby`, normalised submission, server errors mapped to fields).
- **Journeys** (`src/app/journeys.test.tsx`, real route tree against MSW): login redirect and
  return, bad credentials, create → detail → list, delete with confirmation, permission-blocked
  route, 404 product, silent token refresh, unrecoverable session, sign out, edit product.
- **Accessibility** (`src/app/accessibility.test.tsx`): axe-core scans login, dashboard, list,
  form with errors, and detail with the delete dialog open; fails on any serious/critical issue.
- **Browser end-to-end** (`e2e/`, Playwright, desktop and mobile Chromium, against the production
  demo build): login redirect, session survives reload, search, create → edit → delete, and an axe
  scan including colour contrast.

### Performance

- Each feature is its own lazily loaded chunk; React/router and other libraries are split into
  long-cacheable vendor chunks. App code is ~37 KB gzipped; production builds contain no mock code.
- `keepPreviousData` while paging (no skeleton flash), product detail prefetched on hover/focus,
  debounced search, request cancellation on unmount or parameter change.
- Memoised `DataTable` and stable column definitions; narrow Zustand selectors so components
  re-render only for the state they use.
- No web fonts or images to load; icons are inline SVG.

### Accessibility

Semantic landmarks and a skip link; native `<dialog>` for modals (focus trap, Escape); labels,
`aria-invalid` and `aria-describedby` on every form field, with focus moved to the first invalid
one; `aria-sort` on sortable headers; `aria-busy` on loading regions; live regions for toasts and
pagination; visible focus rings; `prefers-reduced-motion` respected. `eslint-plugin-jsx-a11y`
runs in CI.

## Workflow

Git with feature branches merged into `main` through pull requests, Conventional Commits, and
CI on every PR (`.github/workflows/ci.yml`: lint → format → typecheck → tests with coverage → build,
plus a separate Playwright job). A Husky pre-commit hook runs ESLint and Prettier on staged files.
See [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Known limitations and next steps

- Optimistic updates for edits once the backend's conflict behaviour is known.
- Internationalisation (strings are inline; currency and dates already go through `Intl`).
- Move the refresh token to an httpOnly cookie when the backend supports it (ADR 0005).
