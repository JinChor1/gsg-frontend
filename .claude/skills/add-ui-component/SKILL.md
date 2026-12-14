---
name: add-ui-component
description: Add a shadcn/ui component (Radix based) to the frontend and wire it to the theme. Use when a screen needs a UI primitive that is not yet in src/components/ui.
---

# Add a UI component

1. Check `src/components/ui/` — reuse if it exists.
2. Add it: `npm run ui:add <component>` (e.g. `badge`, `dropdown-menu`, `pagination`). Config: `components.json` (`radix-nova`, aliases `@/components/ui`).
3. Review the generated file: keep it generic (no feature logic), keep `cn` from `cn`, remove `"use client"` if present, drop any new dependency that only serves theming we don't use (e.g. `next-themes`).
4. Check bundle impact: `npm run build` and compare chunk sizes. Mention the gzip delta if > 3 KB.
5. Theming goes through CSS variables in `src/index.css`, not per-component overrides.
6. Run `npm run typecheck && npm run lint`.
