---
name: perf-check
description: Measure frontend bundle size and check performance budgets and anti-patterns. Use before a PR, after adding a dependency, or when asked about performance.
---

# Performance check

1. `npm run build` — record gzip size per chunk from the output.
2. Budgets (fail the check if exceeded):
   | Asset                                       | Budget (gzip) |
   | ------------------------------------------- | ------------- |
   | Initial JS (entry + react + router + query) | 150 KB        |
   | Any route chunk                             | 30 KB         |
   | CSS                                         | 15 KB         |
3. `npm run analyze` → open `dist/stats.html` for the treemap when a budget fails.
4. Grep anti-patterns:
   - `from 'lodash'` (must be `lodash-es/<fn>`)
   - router pages imported eagerly instead of `lazy: () => import(...)`
   - `useUiStore()` without a selector
   - `useEffect` + `setState` deriving from props/query data
5. Report a table: chunk, size, budget, status; then findings with fixes. Record budget changes in `docs/DECISIONS.md`.
