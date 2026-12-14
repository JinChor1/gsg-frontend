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
- **Update 2026-12-15 (honest route budgets):** `npm run size` reads Vite's `.vite/manifest.json` and budgets each lazy route's **whole closure**: the route chunk plus every chunk it imports that the initial load doesn't already have, vendor groups included. Only the initial vendor chunks (`react`, `router`, `query`, runtime) are exempt, because they're counted in initial JS. A `forms` vendor group (react-hook-form, resolvers, zod) is kept for long-term caching and shared by form routes, but counts toward each route's 30 KB. This closed a loophole where moving code into a vendor group let a 51 KB route pass.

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
- **Consequences:** Every change runs the full check suite in about 1 minute. Deployment: see ADR-013.

## ADR-013: Branching model and tag-based releases; no hosting

- **Date:** 2026-12-14 · **Status:** Accepted (chosen by project owner)
- **Context:** Releases should be explicit. Hosting is optional in the assignment; free VPS options were evaluated (Oracle Cloud Always Free: registration failed; Google Cloud free `e2-micro`: workable but US-only and 1 GB RAM) and the owner decided not to host.
- **Decision:** `main` (release tags only) / `dev_main` (default, integration) / `feat|fix|chore|hotfix/*`, enforced by a required `branch-policy` check. A `vX.Y.Z` tag on `main` runs the full CI suite and creates a GitHub Release. No deployment workflow, server scripts or production environment.
- **Alternatives:** Tag-triggered deploy to a single VPS with Docker Compose + Caddy (built, then removed); managed PaaS (cold starts on free tiers).
- **Consequences:** Reviewers run the app locally using the README. If hosting is wanted later, add a deploy job after the `ci` job in `release.yml`.

## ADR-014: Teachers screens from Figma — shell, native select, zod/mini, accessibility

- **Date:** 2026-12-15 · **Status:** Accepted
- **Design source:** the Figma file was read in view-only mode (no Figma API connected); the screen mapping and the details that matter are in `docs/REQUIREMENTS.md` ("What the design settles"). Flows and input controls follow it; pixel-perfect is not a goal (assignment rule).
- **Shell:** the sidebar placeholder is replaced by the Figma top header ("School Portal" logo, Classes/Teachers tabs). Each page sets its `<title>`, and focus moves to the page heading after client-side navigation.
- **Add pages, not dialogs:** Figma shows Add Teacher as its own page (`/teachers/new`) with Back; an unsaved-changes guard (`useBlocker` + a native `<dialog>`) protects typed input.
- **Subject is a fixed list:** the 9 subjects from the Figma documentation note, as a dropdown (owner decision; the backend will enforce the same list).
- **Native `<select>` instead of Radix Select (owner decision):** Radix Select plus its popper/scroll-lock cost ~30 KB gz, doubling the Add Teacher route to ~56 KB against the 30 KB budget. A styled native select keeps the route at ~25 KB, behaves best on mobile and is accessible by default; the open option list uses the OS style instead of Figma's.
- **`zod/mini` for form schemas:** same package and rules, functional `.check()` style; measured ~17 KB gz smaller than classic zod for this form.
- **Validation timing:** errors appear on submit, then update as the user types (`mode: 'onSubmit'`, `reValidateMode: 'onChange'`). Validating on blur inserted error text that moved the Submit button between mouse-down and mouse-up, so the click was lost.
- **Data:** a non-blocking route loader starts `GET /api/teachers` in parallel with the page chunk (no request waterfall); after a create the new teacher is appended to the cached list immediately, then the list is revalidated. A failed background refresh keeps the table and shows a toast.
- **Accessibility from the review:** full-strength blue focus ring (≥ 3:1), toasts without `richColors` (contrast), scrollable table region reachable by keyboard with a caption, `aria-required`, one polite status for loading/pending instead of per-field alerts, `aria-current="true"` for the Teachers tab on its sub-page, dark-mode primary with dark text (≥ 4.5:1).

## ADR-015: Classes screens, available form teachers, shared list/form pieces

- **Date:** 2026-12-15 · **Status:** Accepted
- **Form Teacher options (owner decision):** the dropdown lists only teachers who aren't a form teacher yet, from the new `GET /api/teachers?available=true` (backend ADR-019). The class list returns only the teacher's name, so the UI couldn't work this out itself; the spec'd response shapes stay unchanged. Option label is the teacher's name, with the email added when two teachers share a name; the value sent is the email (`teacherEmail`).
- **No teachers left:** Figma shows "No existing teachers." and an "Add a teacher" link inside the open dropdown. A native select can't hold a link (ADR-014), so the select is disabled and the text and link sit under it, tied to it with `aria-describedby`. The link returns the user to Add Class after the teacher is saved.
- **Freshness:** after a class is created, the chosen teacher is removed from the cached available list at once and the list is marked stale (refetched on the next visit), so saving doesn't wait for a refetch of a page the user is leaving. The app-wide 60 s `staleTime` stays; a teacher taken in another tab is caught by the API's 409, which clears the choice and refreshes the options.
- **Server errors to fields:** the API returns only `{ error }` text, so the form matches the backend's fixed message templates (anchored, so a class name containing "form teacher" can't misroute) and shows its own wording: duplicate class under Class Name, teacher taken / unknown under Form Teacher; anything unrecognised becomes a toast. A test pins the backend's exact strings so a wording change fails loudly.
- **Shared pieces:** with two lists and two forms, the common parts moved to `src/components/common` (`ListCard`, `ListTable`, `AddLinkButton`, `UnsavedChangesGuard`, `FieldMessage`) and `src/lib` (`displayTextField`, `list-state`, `nav-state`). Only code used by both features was extracted; form-only pieces land in a shared `form-fields` chunk that list routes never load.
- **Prefetching:** route loaders start `GET /api/classes` and `GET /api/teachers?available=true` in parallel with the page chunk; hovering "+ Add Class" also prefetches the available teachers.
- **Sizes:** Add Class route closure ~26 KB / 30 KB gz (shares the `forms` chunk with Add Teacher); initial JS ~130 KB / 150 KB.
- **Tests:** Jest recycles a worker above 512 MB (`workerIdleMemoryLimit`), since each jsdom suite keeps ~12 MB per worker and runs could run out of memory.
