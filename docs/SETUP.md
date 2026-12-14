# Setup log (frontend)

How this repo was initialised (2026-12-14), so it can be reproduced or audited.

```bash
npm create vite@latest . -- --template react-ts --no-interactive   # create-vite 9.4.1
npm install

# runtime
npm i react-router @tanstack/react-query zustand zod react-hook-form @hookform/resolvers lodash-es \
  tailwindcss @tailwindcss/vite class-variance-authority lucide-react sonner
# dev
npm i -D @tanstack/react-query-devtools @types/lodash-es jest @types/jest jest-environment-jsdom \
  @swc/core @swc/jest @testing-library/react @testing-library/jest-dom @testing-library/user-event \
  @testing-library/dom identity-obj-proxy prettier prettier-plugin-tailwindcss tw-animate-css \
  rollup-plugin-visualizer shadcn

# shadcn/ui (Radix base, Nova preset) and components
npx shadcn@latest init -t vite -b radix -p nova -y --no-monorepo --no-rtl
npx shadcn@latest add input label select table card dialog sonner skeleton field -y
npm uninstall next-themes clsx tailwind-merge     # see DECISIONS ADR-002
```

Hand-written: `vite.config.ts` (Tailwind, `@` alias, `/api` proxy, vendor chunks, analyzer), tsconfig `paths` + `tsconfig.test.json`, `jest.config.js`, `src/test/*`, `.prettierrc.json`, `.oxlintrc.json` overrides, `.env.example`, app shell (`src/app`, `src/pages`, `src/lib`, `src/hooks`, `src/stores`), `.claude/`.

## Local development

Prereqs: Node ≥ 22; backend running on :3000 (see `gsg-backend` README).

```bash
cp .env.example .env.local   # optional; defaults work
npm ci
npm run dev                  # http://localhost:5173
```

## Scripts

| Script                                  | Purpose                                                            |
| --------------------------------------- | ------------------------------------------------------------------ |
| `dev` / `preview`                       | Vite dev server :5173 / preview of build :4173 (both proxy `/api`) |
| `build`                                 | typecheck + production build to `dist/`                            |
| `typecheck`                             | `tsc -b` (app, node config, tests)                                 |
| `lint`                                  | oxlint, warnings fail                                              |
| `format` / `format:check`               | Prettier (+ Tailwind class sorting)                                |
| `test` / `test:watch` / `test:coverage` | Jest (coverage ≥ 70%)                                              |
| `analyze`                               | build + `dist/stats.html` bundle treemap                           |
| `ui:add <name>`                         | add a shadcn component                                             |

## Environment variables (public — bundled into JS)

| Var                     | Default                 | Notes                                    |
| ----------------------- | ----------------------- | ---------------------------------------- |
| `VITE_API_BASE_URL`     | `/api`                  | absolute URL if API is on another origin |
| `VITE_API_PROXY_TARGET` | `http://localhost:3000` | dev/preview proxy target only            |

## Claude Code

`.claude/CLAUDE.md` (project memory), `.claude/settings.json` (permissions), `.claude/agents/*`, `.claude/skills/*`.
