# Contributing

## Branching

- `main` is always releasable and protected: changes land only through pull requests with green CI.
- Branch from `main` using a type prefix: `feat/…`, `fix/…`, `chore/…`, `docs/…`, `test/…`, `refactor/…`.
- Keep branches short-lived and focused on one change.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/): `type(scope): summary`, e.g.
`feat(products): add stock filter` or `fix(api): retry once after token refresh`.

## Pull requests

1. Run `npm run validate` and `npm run e2e` before pushing. (The pre-commit hook already lints and formats the files you commit.)
2. Fill in the PR template (what, why, how to test).
3. At least one approving review; CI (`.github/workflows/ci.yml`) must pass.
4. Squash or merge-commit; delete the branch after merge.

## Code conventions

- **Files**: components `PascalCase.tsx`, hooks `useThing.ts`, everything else `camelCase.ts`; tests sit next to the code as `*.test.ts(x)`.
- **Imports**: use the `@/` alias. Code outside a feature imports only its `index.ts` (enforced by ESLint).
- **Types**: API contracts live in each feature's `model/types.ts`, with a Zod schema where the data comes from the server.
- **State**: server data → React Query; URL-worthy UI state (filters, page) → search params; session/toasts → Zustand; everything else → local `useState`.
- **Styling**: Tailwind utilities with tokens from `src/styles/index.css`; reuse `components/ui` before creating new primitives.
