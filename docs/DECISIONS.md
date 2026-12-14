# Decision log (frontend)

Each entry: context → decision → alternatives → consequences. Newest at the bottom. Use the `record-decision` skill to add entries.

Guiding priority for every decision: **performance first, UX second, then the rest.**

## ADR-001: Vite + React 19 + TypeScript

- **Date:** 2026-12-14 · **Status:** Accepted
- **Context:** Assignment requires React and a single language across FE/BE.
- **Decision:** `create-vite` (v9) `react-ts` template: Vite 8 (Rolldown bundler), React 19, TypeScript 7 (native compiler), oxlint.
- **Alternatives:** Next.js (SSR not needed for an internal admin SPA; more runtime), CRA (deprecated).
- **Consequences:** Fast dev server/builds; static `dist/` deployable to any CDN.

## ADR-002: shadcn/ui (Radix, `radix-nova` preset) + Tailwind CSS v4

- **Date:** 2026-12-14 · **Status:** Accepted (chosen by project owner)
- **Context:** Need table, form, select, dialog, toast primitives matching Figma; bundle size matters.
- **Decision:** shadcn/ui copy-in components on Radix + Tailwind v4 via `@tailwindcss/vite`. Uses the `cn` package for class merging (replaces clsx + tailwind-merge). Components added: button, input, label, select, table, card, dialog, sonner, skeleton, separator, field.
- **Alternatives:** Ant Design (fastest to build, ~300 KB+), MUI (runtime CSS-in-JS), Mantine.
- **Consequences:** Only used components ship; full control to match Figma. Removed `next-themes` (shadcn sonner default) — light theme only, saves a dependency. `shadcn` CLI is a devDependency (its CSS is consumed at build time).

## ADR-003: React Router v7 (library/data-router mode) with lazy routes

- **Date:** 2026-12-14 · **Status:** Accepted (chosen by project owner)
- **Decision:** `createBrowserRouter`; each page is a route module exporting `Component`, loaded via `lazy`.
- **Alternatives:** TanStack Router (better type safety, smaller community).
- **Consequences:** Route-level code splitting by default.

## ADR-004: TanStack Query for server state

- **Date:** 2026-12-14 · **Status:** Accepted (requested)
- **Decision:** Single `QueryClient` (`src/lib/query-client.ts`) with `staleTime` 60 s, `gcTime` 5 min, no refetch on focus, 1 retry. Devtools lazy-loaded in dev only (verified absent from prod bundle).
- **Consequences:** Caching/deduping removes redundant requests; mutations invalidate per-feature query keys.

## ADR-005: React Hook Form + Zod for forms; Zustand for UI state only

- **Date:** 2026-12-14 · **Status:** Accepted (chosen by project owner)
- **Context:** Request mentioned "Zustand & Zod" for forms. Zustand is a global store, not a form library.
- **Decision:** RHF (uncontrolled inputs → minimal re-renders) + `@hookform/resolvers/zod`. Zod 4 schemas mirror backend validation. Zustand 5 kept for small client UI state with selectors (`src/stores/ui-store.ts`).
- **Alternatives:** TanStack Form; form state in Zustand (more code, more re-renders).

## ADR-006: Native `fetch` wrapper + Vite dev proxy (no axios, no CORS in dev)

- **Date:** 2026-12-14 · **Status:** Accepted (chosen by project owner)
- **Decision:** `src/lib/api-client.ts` `apiRequest<T>()`; throws `ApiError(status, message)` using the API's `{ error }`. Base `VITE_API_BASE_URL` (default `/api`); Vite proxies `/api` → `VITE_API_PROXY_TARGET` (default `http://localhost:3000`).
- **Consequences:** Saves ~13 KB gz vs axios. Production needs either same-origin `/api` (reverse proxy / rewrite) or `VITE_API_BASE_URL` set to the API origin + backend CORS allow-list.

## ADR-007: lodash-es, per-method imports

- **Date:** 2026-12-14 · **Status:** Accepted (requested)
- **Decision:** `lodash-es` and import per function (`lodash-es/debounce`) so only used code ships. `useDebouncedValue` hook for search/filter inputs.

## ADR-008: Jest 30 + Testing Library with SWC transform

- **Date:** 2026-12-14 · **Status:** Accepted (requested)
- **Context:** Jest requested (Vitest would be the Vite-native default).
- **Decision:** `@swc/jest` (fast TS/TSX transform), jsdom env, `@testing-library/{react,jest-dom,user-event}`. `import.meta.env` is not available under Jest, so `@/lib/env` is mapped to `src/test/env.mock.ts`; `src/test/polyfills.ts` adds TextEncoder and a guard `fetch`. Separate `tsconfig.test.json` adds node/jest types without leaking them into app code. Coverage threshold 70%. `msw` was considered and dropped (Jest+jsdom friction); tests stub `fetch`.

## ADR-009: Bundle splitting & budgets

- **Date:** 2026-12-14 · **Status:** Accepted
- **Decision:** Rolldown `advancedChunks` splits `react`, `router`, `query` vendor chunks for long-term caching. `npm run analyze` produces `dist/stats.html`. Budgets: initial JS ≤ 150 KB gz, route chunk ≤ 30 KB gz, CSS ≤ 15 KB gz.
- **Baseline (empty shell):** react 68 KB, router 30 KB, query 7 KB, app 24 KB, CSS 9.7 KB (gzip).

## ADR-010: Tooling — oxlint + Prettier, npm, Node ≥ 22

- **Date:** 2026-12-14 · **Status:** Accepted
- **Decision:** oxlint (template default, very fast) with `--deny-warnings`; Prettier + `prettier-plugin-tailwindcss` (class sorting); npm (chosen by project owner).
- **Known issue:** `npm audit` reports moderate advisories in dev-only transitive deps of Jest (minimatch/glob). `npm audit --omit=dev` is clean. Revisit when Jest publishes fixed ranges.

## ADR-011: Geist variable font from shadcn preset

- **Date:** 2026-12-14 · **Status:** Provisional
- **Decision:** Keep `@fontsource-variable/geist` from the preset until Figma typography is checked; replace or subset (latin only) if the design uses another font — currently all subsets are emitted.

## ADR-012: GitHub Actions CI, branch protection, Dependabot

- **Date:** 2026-12-14 · **Status:** Accepted
- **Context:** Next step after scaffolding: a public GitHub repo and an automated quality gate.
- **Decision:** One `ci.yml` workflow (details in `docs/CI-CD.md`); protected `main` requiring a PR and green `ci`; Dependabot weekly for npm and Actions. Actions on their current majors (checkout/setup-node/upload-artifact v7), which run on Node 24.
- **Alternatives:** Separate workflows per check (more parallel, slower overall for a small repo); required reviews (impossible for a solo developer).
- **Consequences:** Every change runs the full check suite in about 1 minute. CD is deferred until hosting is chosen.

## ADR-013: Branching model and tag-triggered deployment to a Google Cloud free tier VM

- **Date:** 2026-12-14 · **Status:** Accepted (chosen by project owner)
- **Context:** Releases should be explicit and free to host. Oracle Cloud Always Free was the first choice but account registration failed, so the target is Google Cloud's always-free `e2-micro` (x86_64, 1 GB RAM, 30 GB standard disk, US regions only) running DB + Redis + API + web.
- **Decision:** `main` (tags only) / `dev_main` (default, integration) / `feat|fix|chore|hotfix/*`, enforced by a `branch-policy` required check. A `vX.Y.Z` tag on `main` runs CI, builds a `linux/amd64` image to GHCR and deploys over SSH with Docker Compose; Caddy terminates TLS. The stack is memory-limited to ~750 MB (Postgres 64 MB shared buffers, Redis 48 MB, Node heap 160 MB) with 2 GB swap. The web image is the static build on unprivileged nginx (port 8080); Caddy compresses and routes `/api` to the API, so the browser stays same-origin.
- **Alternatives:** Oracle Cloud Always Free (registration failed); a paid US$4–6/month VPS with a Singapore region (more RAM, lower latency; still the upgrade path); free PaaS split across Render/Neon/Upstash (cold starts after idle hurt performance); deploying on every push to `main`.
- **Consequences:** Free hosting but US-only regions (~170–200 ms from Singapore) and tight memory; one VM is a single point of failure; nightly `pg_dump` backups on the VM. The external IPv4 may cost ~US$3.65/month (sources disagree): check billing after the first days. Rollback = `deploy.sh <service> <older tag>`.
