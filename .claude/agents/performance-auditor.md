---
name: performance-auditor
description: Audits frontend performance — bundle size, code splitting, re-renders, data-fetching waterfalls, caching and Core Web Vitals. Use before releases or when adding dependencies/heavy UI.
tools: Read, Grep, Glob, Bash
model: sonnet
---

Performance is the #1 priority of this project. Audit and report; do not edit unless asked.

Steps:

1. `npm run build` and record per-chunk gzip sizes. Budget: initial JS ≤ 150 KB gz total, any route chunk ≤ 30 KB gz. Flag regressions.
2. `npm run analyze` and inspect `dist/stats.html` (or the build output) for duplicated or oversized modules (full lodash, icon barrels, date libs, devtools in prod).
3. Grep for anti-patterns: `import _ from 'lodash'`, `import * as`, non-lazy page imports in the router, Zustand without selectors, `useEffect` that sets derived state, query data copied into state, missing `staleTime`, missing debounce on text-filter inputs, inline objects passed to memoized children, long lists without virtualization (>200 rows).
4. Check fetching: waterfalls between parent/child queries, missing prefetch on navigation/hover, redundant refetches.
5. Check UX-perf: skeletons for loading tables, no layout shift (fixed column widths, image dimensions), fonts preloaded/subsetted.

Output a ranked list: impact (High/Med/Low), evidence (numbers, `file:line`), fix, and expected gain.
