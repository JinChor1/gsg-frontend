# Roadmap (frontend)

All optional assignment items are in scope except hosting, which was decided against (see ADR-013).

## Phase 1 — Screens (next)

- [ ] Map the 4 Figma nodes to screens (`docs/REQUIREMENTS.md`), align theme tokens (colours, radius, font)
- [ ] Teachers: list (table, skeleton, empty state) + register form (RHF + Zod, toasts)
- [ ] Classes: list + add form (level select, name, form-teacher select — only teachers without a class)
- [ ] Error UX: API `{ error }` shown inline/toast; 404 page; error boundary per route (`errorElement`)

## Phase 2 — Optional items & quality

- [ ] **Unit tests** — schemas, forms, lists, hooks (≥ 70%, aim 85%)
- [ ] **README** — run instructions, assumptions (hosted links: not applicable)
- [ ] Prefetch list queries on nav hover (`queryClient.prefetchQuery`) and in route loaders
- [ ] Accessibility pass (`ux-accessibility-reviewer` agent) and performance pass (`perf-check` skill)
- [ ] Subset fonts to latin / align with Figma font
- [ ] Optional: Playwright smoke E2E against the local backend

## Phase 3 — GitHub + CI/CD: done 2026-12-14

Public repo, branch model (`main` / `dev_main` / `feat|fix|chore|hotfix/*`), CI on every PR, tag-based GitHub Releases, Dependabot. Details: [CI-CD.md](CI-CD.md).

## Hosting

Not pursued: it is optional in the assignment (ADR-013). The app is evaluated by running it locally (README).
