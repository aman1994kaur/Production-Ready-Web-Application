# 0002 — Feature-based folders with a public API per feature

**Status:** accepted

**Decision.** Code is grouped by business feature (`features/auth`, `features/products`,
`features/dashboard`), each with `model / api / hooks / components / pages` and a single
`index.ts` as its public surface. Shared, feature-agnostic code lives in `components/ui`,
`hooks` and `lib`. ESLint forbids deep imports into another feature.

**Consequences.** A feature can be understood, tested or removed as a unit, and adding a feature
(e.g. orders, suppliers) does not touch existing ones. Cross-feature needs are explicit
(e.g. dashboard imports `StockBadge` from `@/features/products`). Query keys shared across
features live in `lib/query/sharedKeys.ts`.
