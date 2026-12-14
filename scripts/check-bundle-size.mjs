// Fails CI when the production bundle exceeds the budgets in docs/DECISIONS.md (ADR-009).
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const DIST = 'dist'
const KB = 1024
const BUDGET = { initialJs: 150 * KB, chunk: 30 * KB, css: 15 * KB }
const VENDOR_CHUNKS = /^(react|router|query|rolldown-runtime)-/

const gz = (file) => gzipSync(readFileSync(join(DIST, file))).length
const fmt = (n) => `${(n / KB).toFixed(1)} KB`

// Initial JS = entry script + everything it modulepreloads in index.html.
const html = readFileSync(join(DIST, 'index.html'), 'utf8')
const initial = new Set(
  [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.js)"/g)].map((m) => m[1]),
)

const assets = readdirSync(join(DIST, 'assets'))
const failures = []
const rows = []

const initialSize = [...initial].reduce((sum, f) => sum + gz(f), 0)
rows.push(['initial JS', initialSize, BUDGET.initialJs])

for (const file of assets) {
  const path = `assets/${file}`
  if (file.endsWith('.css')) rows.push([path, gz(path), BUDGET.css])
  else if (file.endsWith('.js') && !initial.has(path) && !VENDOR_CHUNKS.test(file))
    rows.push([path, gz(path), BUDGET.chunk])
}

for (const [name, size, budget] of rows) {
  const ok = size <= budget
  if (!ok) failures.push(name)
  console.log(
    `${ok ? 'ok  ' : 'FAIL'} ${name.padEnd(48)} ${fmt(size).padStart(9)} / ${fmt(budget)}`,
  )
}

if (failures.length) {
  console.error(`\nBundle budget exceeded: ${failures.join(', ')}`)
  process.exit(1)
}
