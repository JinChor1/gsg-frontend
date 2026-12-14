// Fails CI when the production bundle exceeds the budgets in docs/DECISIONS.md (ADR-009).
// Budgets are per route *closure*: what a user downloads to open that route after the app
// has loaded (route chunk + every chunk it statically imports that isn't already initial).
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const DIST = 'dist'
const KB = 1024
const BUDGET = { initialJs: 150 * KB, route: 30 * KB, css: 15 * KB }
// Long-cacheable vendor chunks loaded up front with the entry (see vite.config.ts).
const VENDOR_CHUNKS = /^(react|router|query|rolldown-runtime)-/

const gz = (file) => gzipSync(readFileSync(join(DIST, file))).length
const fmt = (n) => `${(n / KB).toFixed(1)} KB`

/** @type {Record<string, { file: string, imports?: string[], css?: string[], isEntry?: boolean, isDynamicEntry?: boolean, src?: string }>} */
const manifest = JSON.parse(readFileSync(join(DIST, '.vite/manifest.json'), 'utf8'))

/** Files of a manifest chunk and all chunks it statically imports, recursively. */
function closure(key, seen = new Set()) {
  if (seen.has(key)) return seen
  seen.add(key)
  for (const dep of manifest[key].imports ?? []) closure(dep, seen)
  return seen
}
const filesOf = (keys) => new Set([...keys].map((k) => manifest[k].file))

const entryKey = Object.keys(manifest).find((k) => manifest[k].isEntry)
if (!entryKey) throw new Error('No entry chunk in the Vite manifest')
const initial = filesOf(closure(entryKey))

const failures = []
const rows = []
const check = (name, size, budget, detail = '') => {
  if (size > budget) failures.push(name)
  rows.push([size <= budget ? 'ok  ' : 'FAIL', name, size, budget, detail])
}

const initialSize = [...initial].reduce((sum, f) => sum + gz(f), 0)
const vendor = [...initial].filter((f) => VENDOR_CHUNKS.test(f.replace('assets/', '')))
check('initial JS', initialSize, BUDGET.initialJs, `${initial.size} files, ${vendor.length} vendor`)

for (const [key, chunk] of Object.entries(manifest)) {
  if (!chunk.isDynamicEntry) continue
  const files = [...filesOf(closure(key))].filter((f) => !initial.has(f))
  const parts = files
    .map((f) => [f, gz(f)])
    .sort((a, b) => b[1] - a[1])
    .map(([f, size]) => `${f.replace(/^assets\/|-[\w-]{8}\.js$/g, '')} ${fmt(size)}`)
  const total = files.reduce((sum, f) => sum + gz(f), 0)
  check(`route ${chunk.src ?? key}`, total, BUDGET.route, parts.join(' + '))
}

const cssFiles = new Set(Object.values(manifest).flatMap((c) => c.css ?? []))
for (const css of cssFiles) check(css, gz(css), BUDGET.css)

for (const [status, name, size, budget, detail] of rows) {
  console.log(
    `${status} ${name.padEnd(36)} ${fmt(size).padStart(9)} / ${fmt(budget).padEnd(9)} ${detail}`,
  )
}

if (failures.length) {
  console.error(`\nBundle budget exceeded: ${failures.join(', ')}`)
  process.exit(1)
}
