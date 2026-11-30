import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { checkRepo } from './check-repo.mjs'

function repo(files) {
  const root = mkdtempSync(join(tmpdir(), 'check-repo-'))
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), text)
  }
  return root
}

const lines = (count) => 'x\n'.repeat(count)
const healthy = {
  'AGENTS.md': '# Agents\n\nSee [docs](docs/README.md).\n',
  'docs/README.md': '# Docs\n',
  'docs/sales/README.md': '# Sales\n',
  'docs/sales/quotes/README.md': '# Quotes\n',
  'src/domains/sales/quotes/quote.ts': 'export const quote = 1\n',
  'plans/README.md': '| [001](sales/quotes/001-quote.md) | Done |\n',
  'plans/sales/quotes/001-quote.md': '# Quote\n\nStatus: Done\n',
}

test('a healthy repository passes', () => {
  assert.deepEqual(checkRepo(repo(healthy)).errors, [])
})

test('a source file over the hard limit fails, over the soft limit warns', () => {
  const result = checkRepo(
    repo({ ...healthy, 'src/big.ts': lines(401), 'src/medium.py': lines(251) }),
  )
  assert.match(result.errors.join('\n'), /src\/big\.ts has 401 lines/)
  assert.match(result.warnings.join('\n'), /src\/medium\.py has 251 lines/)
})

test('a baseline entry is a ceiling that must be removed once the file is small', () => {
  const grown = repo({
    ...healthy,
    'src/old.ts': lines(420),
    'scripts/size-baseline.json': '{"src/old.ts": 410}',
  })
  assert.match(checkRepo(grown).errors.join('\n'), /above its baseline ceiling of 410/)
  const shrunk = repo({
    ...healthy,
    'src/old.ts': lines(10),
    'scripts/size-baseline.json': '{"src/old.ts": 410}',
  })
  assert.match(checkRepo(shrunk).errors.join('\n'), /Remove it from scripts\/size-baseline\.json/)
})

test('long documents and a long AGENTS.md fail', () => {
  const result = checkRepo(repo({ ...healthy, 'docs/long.md': lines(201), 'AGENTS.md': lines(41) }))
  assert.match(result.errors.join('\n'), /docs\/long\.md has 201 lines/)
  assert.match(result.errors.join('\n'), /AGENTS\.md has 41 lines \(limit 40\)/)
})

test('broken local links and placeholders fail, but code examples are ignored', () => {
  const text =
    '[gone](missing.md) [bad](%E0%A4%A.md) {{NAME}}\n\n```md\n[fine](nowhere.md) {{OK}}\n```\n`[also](fine.md)`\n'
  const errors = checkRepo(repo({ ...healthy, 'docs/README.md': text })).errors.join('\n')
  assert.match(errors, /links to missing\.md/)
  assert.match(errors, /links to %E0%A4%A\.md/)
  assert.match(errors, /still has a \{\{PLACEHOLDER\}\}/)
  assert.doesNotMatch(errors, /nowhere\.md|fine\.md/)
})

test('code and docs folders must match both ways', () => {
  const errors = checkRepo(
    repo({
      ...healthy,
      'src/domains/billing/invoices/invoice.ts': 'export const x = 1\n',
      'docs/support/README.md': '# Support\n',
    }),
  ).errors.join('\n')
  assert.match(errors, /Domain billing has no docs\/billing\/README\.md/)
  assert.match(errors, /Subdomain billing\/invoices has no docs\/billing\/invoices\/README\.md/)
  assert.match(errors, /docs\/support\/ has no matching src\/domains\/support\//)
})

test('a plan needs a valid status and a row in the plan index', () => {
  const errors = checkRepo(
    repo({ ...healthy, 'plans/sales/quotes/002-new.md': '# New\n\nStatus: Maybe\n' }),
  ).errors.join('\n')
  assert.match(errors, /002-new\.md needs a line "Status:/)
  assert.match(errors, /002-new\.md is not listed in plans\/README\.md/)
})

test('run as a command, it fails a broken repository, even through a symlinked folder', () => {
  const root = repo({ ...healthy, 'src/big.ts': lines(401) })
  const link = join(mkdtempSync(join(tmpdir(), 'check-repo-link-')), 'scripts')
  symlinkSync(dirname(fileURLToPath(import.meta.url)), link, 'dir')
  const run = spawnSync(process.execPath, [join(link, 'check-repo.mjs'), root], {
    encoding: 'utf8',
  })
  assert.equal(run.status, 1)
  assert.match(run.stderr, /error: src\/big\.ts has 401 lines/)
})
