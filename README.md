# GSG School Admin — Web

[![CI](https://github.com/JinChor1/gsg-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/JinChor1/gsg-frontend/actions/workflows/ci.yml)

React + TypeScript admin UI to register and list teachers and classes (GSG full-stack take-home). API: [gsg-backend](https://github.com/JinChor1/gsg-backend).

> Status: project scaffold. Screens are tracked in [docs/ROADMAP.md](docs/ROADMAP.md).

**Stack:** Vite · React 19 · TypeScript · React Router 7 · TanStack Query · React Hook Form + Zod · Zustand · shadcn/ui + Tailwind v4 · lodash-es · Jest + Testing Library.

## Run locally

Prerequisites: Node ≥ 22 and the API running on `http://localhost:3000` (see `gsg-backend`).

```bash
npm ci
npm run dev           # http://localhost:5173 (proxies /api to :3000)
```

Checks:

```bash
npm test              # or npm run test:coverage
npm run lint && npm run typecheck && npm run build
npm run analyze       # bundle treemap at dist/stats.html
```

## Assumptions

See [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) and the backend's assumptions table.

## Hosted

Not deployed yet. Target: one Google Cloud free tier VM (`e2-micro`), deployed by pushing a `vX.Y.Z` tag on `main` — see [gsg-backend/docs/DEPLOYMENT.md](https://github.com/JinChor1/gsg-backend/blob/dev_main/docs/DEPLOYMENT.md).

## Docs

- [Requirements & Figma links](docs/REQUIREMENTS.md)
- [Decisions (ADRs)](docs/DECISIONS.md)
- [Setup log & env vars](docs/SETUP.md)
- [Roadmap, CI/CD & hosting plan](docs/ROADMAP.md)
- [GitHub & CI/CD setup, branching, releases](docs/CI-CD.md)
- Claude Code config: [.claude/](.claude/)
