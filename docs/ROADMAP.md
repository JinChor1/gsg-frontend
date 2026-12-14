# Roadmap (frontend)

All optional assignment items are in scope except hosting, which is planned below and decided later.

## Phase 1 — Screens (next)

- [ ] Map the 4 Figma nodes to screens (`docs/REQUIREMENTS.md`), align theme tokens (colours, radius, font)
- [ ] Teachers: list (table, skeleton, empty state) + register form (RHF + Zod, toasts)
- [ ] Classes: list + add form (level select, name, form-teacher select — only teachers without a class)
- [ ] Error UX: API `{ error }` shown inline/toast; 404 page; error boundary per route (`errorElement`)

## Phase 2 — Optional items & quality

- [ ] **Unit tests** — schemas, forms, lists, hooks (≥ 70%, aim 85%)
- [ ] **README** — run instructions, assumptions, hosted link (placeholder until hosting)
- [ ] Prefetch list queries on nav hover (`queryClient.prefetchQuery`) and in route loaders
- [ ] Accessibility pass (`ux-accessibility-reviewer` agent) and performance pass (`perf-check` skill)
- [ ] Subset fonts to latin / align with Figma font
- [ ] Optional: Playwright smoke E2E against the local backend

## Phase 3 — GitHub + CI/CD: done 2026-12-14 ([CI-CD.md](CI-CD.md)); first deploy waits for the VM

Repo: `gsg-frontend` (public). Branch protection on `main`.

`.github/workflows/ci.yml` (on PR and push to main):

1. checkout, setup-node 22 with npm cache, `npm ci`
2. `npm run format:check` · `npm run lint` · `npm run typecheck`
3. `npm run test:coverage` (upload coverage artifact)
4. `npm run build` + bundle budget check (fail if initial JS > 150 KB gz) and upload `dist` artifact
5. `npm audit --omit=dev --audit-level=high`

Extras: Dependabot, `concurrency` cancel-in-progress, Lighthouse CI on the preview build (performance ≥ 90).
`deploy.yml`: on push to main after CI → deploy `dist/` (shape depends on hosting choice); preview deployments per PR if the host supports it.

## Hosting plan (decided: Google Cloud free tier `e2-micro` VM — see ADR-013 and DEPLOYMENT.md; options below kept for reference)

| Option                  | How                                                                          | Pros                                         | Cons                          |
| ----------------------- | ---------------------------------------------------------------------------- | -------------------------------------------- | ----------------------------- |
| **A. Vercel**           | Static Vite build, `vercel.json` rewrite `/api/*` → API URL and SPA fallback | PR previews, global CDN, zero config         | Rewrites add a hop to the API |
| **B. Cloudflare Pages** | `_redirects` SPA fallback; `VITE_API_BASE_URL` = API URL (CORS)              | Fastest CDN, generous free tier, PR previews | Needs backend CORS allow-list |
| **C. Netlify**          | `_redirects` with `/api/*` proxy + SPA fallback                              | Same-origin `/api` (no CORS)                 | Slightly slower builds        |
| **D. Same host as API** | Serve `dist/` from the API host behind one domain                            | One deploy                                   | Couples FE/BE releases        |

Recommendation: **B (Cloudflare Pages)** for performance, or **A** if PR previews + rewrites matter more. Production needs SPA fallback to `index.html` and long-cache headers for `/assets/*` (hashed) with `no-cache` for `index.html`.
