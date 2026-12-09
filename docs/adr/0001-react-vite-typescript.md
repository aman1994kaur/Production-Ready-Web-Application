# 0001 — React + Vite + TypeScript SPA

**Status:** accepted

**Context.** The app is an authenticated back-office tool: no SEO needs, all data is per-user,
and it will talk to a separate backend team's API.

**Decision.** A client-rendered SPA with React 19, Vite and strict TypeScript.
React Router (data router) handles routing; Tailwind CSS v4 handles styling via design tokens.

**Consequences.** Simple static hosting (any CDN) and fast builds. No server rendering, so
first paint depends on JS, which is mitigated with route-level code splitting and small chunks.
Next.js was considered; its server features add little for a logged-in dashboard and would
couple deployment to a Node runtime.
