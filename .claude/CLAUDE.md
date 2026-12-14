# GSG Frontend — School Admin (React)

Admin UI for a private education business to manage **teachers** and **classes**.
Requirements: `docs/REQUIREMENTS.md` (from the GSG take-home PDF). Backend lives in the sibling repo `gsg-backend`.

## Priorities (in order)

1. **Performance** — small bundles, minimal re-renders, cached server data.
2. **UX** — matches Figma user flows and input controls, fast feedback, accessible.
3. Everything else (readability, testability, security) — still assessed, never sacrificed.

## Stack

Vite 8 · React 19 · TypeScript 7 (strict) · React Router 7 (data router, lazy routes) · TanStack Query 5 ·
React Hook Form + Zod 4 · Zustand 5 · shadcn/ui (Radix, `radix-nova` preset) + Tailwind v4 · lodash-es · Jest 30 + Testing Library (SWC) · oxlint · Prettier.

## Commands

```
npm run dev            # http://localhost:5173, proxies /api -> http://localhost:3000
npm run build          # tsc -b && vite build
npm run typecheck
npm run lint           # oxlint, warnings fail
npm run format         # prettier --write
npm test               # jest; test:watch, test:coverage (70% threshold)
npm run analyze        # dist/stats.html bundle treemap
npm run ui:add <name>  # add a shadcn component into src/components/ui
```

Before declaring work done run: `npm run typecheck && npm run lint && npm test && npm run build`.

## Layout

```
src/
  app/            providers, router, root layout (app shell)
  pages/          route modules; export `Component` (React Router lazy convention)
  features/<x>/   api.ts (fetchers) · queries.ts (useQuery/useMutation + query keys) · schema.ts (Zod) · components/ · *.test.tsx
  components/ui/  shadcn-generated primitives — edit sparingly, never hand-roll duplicates
  hooks/ lib/ stores/ test/
```

Import with the `@/` alias. Tests sit next to the code as `*.test.ts(x)`.

## Rules

- **Server state = TanStack Query only.** Never copy query data into Zustand or `useState`. Query keys come from a per-feature key factory (`teacherKeys.all`, …). Invalidate on mutation success.
- **Forms = React Hook Form + `zodResolver`.** Zod schema in `features/<x>/schema.ts`, `z.infer` for types. Mirror backend validation rules; show the API's `{ error }` message on failure (`ApiError.message`).
- **Zustand** only for small client UI state; always subscribe with a selector.
- **HTTP** via `apiRequest` in `src/lib/api-client.ts` (no axios). Base path `/api`.
- **Performance**: lazy-load routes/heavy components; import lodash per-method (`lodash-es/debounce`); debounce search inputs (`useDebouncedValue`); no inline object/array props on memoized children in hot lists; skeletons instead of spinners for loading tables.
- **UX**: follow Figma (`docs/REQUIREMENTS.md` has node links); every mutation gives a toast (sonner); disable submit while pending; keyboard and screen-reader accessible (labels, `aria-*`, focus management in dialogs).
- **Security**: no `dangerouslySetInnerHTML`; `VITE_*` env vars are public — never put secrets there.
- Don't hand-edit `package-lock.json`. Ask before adding a dependency; justify bundle cost (gzip KB) in `docs/DECISIONS.md`.
- Record every notable decision in `docs/DECISIONS.md` (use the `record-decision` skill).

## Git workflow

- Never commit to `main` or `dev_main` directly. Branch from `dev_main` as `feat/…`, `fix/…` or `chore/…` (lowercase kebab-case) and open a PR into `dev_main`; squash-merge.
- `hotfix/…` branches start from `main`, PR into `main`, then back-merge `main` → `dev_main`.
- Releases: PR `dev_main` → `main` with a merge commit, then tag `vX.Y.Z` on `main` — the tag runs CI and creates a GitHub Release (no hosting). Only tag when the user asks. Details: `docs/CI-CD.md`.

## Agents & skills

Agents in `.claude/agents/`: code-reviewer, react-specialist, unit-test-writer, performance-auditor, ux-accessibility-reviewer, figma-implementer.
Skills in `.claude/skills/`: new-feature, add-ui-component, write-tests, perf-check, figma-to-ui, record-decision.
