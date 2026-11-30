import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)))

// A fake GitHub CLI: it logs every call and answers from the scenario, so no test reaches GitHub.
const fakeGh = `#!/usr/bin/env node
const fs = require('node:fs')
const args = process.argv.slice(2)
const input = args.includes('--input') ? fs.readFileSync(0, 'utf8') : ''
fs.appendFileSync(process.env.FAKE_GH_LOG, JSON.stringify({ args, input, cwd: process.cwd(), ghRepo: process.env.GH_REPO ?? null }) + '\\n')
const scenario = JSON.parse(process.env.FAKE_GH_SCENARIO)
const method = args.includes('--method') ? args[args.indexOf('--method') + 1] : 'GET'
const path = args.find((arg) => arg.startsWith('repos/')) ?? ''
const answer = (out, code = 0) => { process.stdout.write(out); process.exit(code) }
const refuse = () => { process.stderr.write('HTTP 422'); process.exit(1) }
if (args[0] === 'repo') {
  answer(JSON.stringify({ nameWithOwner: 'acme/demo', defaultBranchRef: { name: 'main' },
    viewerPermission: scenario.permission ?? 'ADMIN', isTemplate: scenario.isTemplate ?? false }))
}
if (method === 'GET' && path.endsWith('/branches/development')) {
  process.stderr.write('HTTP 404')
  process.exit(1)
}
if (method === 'GET' && path.endsWith('/git/ref/heads/main')) answer('abc123')
if (method === 'GET' && path.endsWith('/rulesets')) {
  if (scenario.rulesetsFail) refuse()
  answer(JSON.stringify(scenario.rulesets ?? []))
}
if (method === 'GET' && path.endsWith('/topics')) {
  if (scenario.topicsFail) refuse()
  answer((scenario.topics ?? []).join('\\n'))
}
if (scenario.refuse && path.endsWith(scenario.refuse)) refuse()
if (scenario.refuseBody && input.includes(scenario.refuseBody)) refuse()
answer('{}')
`

// Runs a copy of the script in a fresh repository folder with its own rulesets.
function run(args, scenario = {}) {
  const folder = mkdtempSync(join(tmpdir(), 'setup-github-'))
  const project = join(folder, 'project')
  mkdirSync(join(project, 'scripts'), { recursive: true })
  cpSync(join(repoRoot, 'scripts/setup-github.mjs'), join(project, 'scripts/setup-github.mjs'))
  cpSync(join(repoRoot, '.github/rulesets'), join(project, '.github/rulesets'), { recursive: true })
  writeFileSync(join(folder, 'gh'), fakeGh)
  chmodSync(join(folder, 'gh'), 0o755)
  const script = join(project, 'scripts/setup-github.mjs')
  const log = join(folder, 'calls.log')
  writeFileSync(log, '')
  const result = spawnSync(process.execPath, [script, ...args], {
    cwd: tmpdir(),
    encoding: 'utf8',
    env: {
      ...process.env,
      PATH: `${folder}${delimiter}${process.env.PATH}`,
      FAKE_GH_LOG: log,
      GH_REPO: 'someone-else/other-repo',
      FAKE_GH_SCENARIO: JSON.stringify(scenario),
    },
  })
  const calls = readFileSync(log, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse)
  const writes = calls.filter((call) => call.args.includes('--method'))
  return { ...result, calls, writes, project }
}

const writeTo = (writes, method, suffix) =>
  writes.find((call) => call.args.includes(method) && call.args.at(3).endsWith(suffix))

// The fake gh is a script with a shebang, which Windows cannot run directly.
const options = { skip: process.platform === 'win32' && 'needs a POSIX shell' }

test('preview makes no changes and lists the plan', options, () => {
  const result = run([])
  assert.equal(result.status, 0)
  assert.deepEqual(result.writes, [])
  assert.match(result.stdout, /Preview for acme\/demo:/)
  assert.match(result.stdout, /would: create the ruleset "Protect main"/)
})

test('every call targets the repository that holds the script', options, () => {
  const result = run([])
  assert.ok(result.calls.length > 0)
  // run() starts the script from the system temp folder, not from the project folder.
  assert.ok(result.calls.every((call) => call.cwd === realpathSync(result.project)))
  // GH_REPO would point gh at another repository, so the script removes it.
  assert.ok(result.calls.every((call) => call.ghRepo === null))
})

test('a person without admin rights is stopped before any change', options, () => {
  const result = run(['--apply'], { permission: 'WRITE' })
  assert.equal(result.status, 1)
  assert.deepEqual(result.writes, [])
  assert.match(result.stderr, /You need admin rights on acme\/demo/)
})

test('apply creates development, the rulesets and the topics', options, () => {
  const result = run(['--apply', '--topics', 'invoices, typescript'])
  assert.equal(result.status, 0)
  assert.equal(JSON.parse(writeTo(result.writes, 'POST', '/git/refs').input).sha, 'abc123')
  const rulesets = result.writes.filter((call) => call.args.at(3) === 'repos/acme/demo/rulesets')
  assert.deepEqual(rulesets.map((call) => JSON.parse(call.input).name).sort(), [
    'Protect development',
    'Protect main',
  ])
  assert.deepEqual(JSON.parse(writeTo(result.writes, 'PUT', '/topics').input).names, [
    'invoices',
    'typescript',
  ])
  const settings = result.writes.filter((call) => call.args.includes('PATCH')).map((c) => c.input)
  assert.ok(settings.some((input) => JSON.parse(input).allow_auto_merge === true))
})

test('topics are added to the current ones, and an unreadable list changes none', options, () => {
  const merged = run(['--apply', '--topics', 'invoices'], { topics: ['finance'] })
  assert.deepEqual(JSON.parse(writeTo(merged.writes, 'PUT', '/topics').input).names, [
    'finance',
    'invoices',
  ])
  const failed = run(['--apply', '--topics', 'invoices'], { topicsFail: true })
  assert.equal(failed.status, 1)
  assert.equal(writeTo(failed.writes, 'PUT', '/topics'), undefined)
})

test('a template keeps main as its default branch', options, () => {
  const result = run(['--apply'], { isTemplate: true })
  assert.equal(result.status, 0)
  const defaults = result.writes.filter((call) => call.input.includes('default_branch'))
  assert.deepEqual(defaults, [])
})

test('a ruleset that already exists is updated, not created twice', options, () => {
  const result = run(['--apply'], { rulesets: [{ id: 7, name: 'Protect main' }] })
  assert.equal(result.status, 0)
  assert.ok(writeTo(result.writes, 'PUT', '/rulesets/7'))
  const created = result.writes.filter((call) => call.args.at(3) === 'repos/acme/demo/rulesets')
  assert.deepEqual(
    created.map((call) => JSON.parse(call.input).name),
    ['Protect development'],
  )
})

test(
  'an unreadable ruleset list stops every ruleset change and holds back auto-merge',
  options,
  () => {
    const result = run(['--apply'], { rulesetsFail: true })
    assert.equal(result.status, 1)
    assert.equal(result.writes.filter((call) => call.args.at(3).includes('/rulesets')).length, 0)
    assert.match(result.stdout, /refused: read the current rulesets/)
    assert.ok(result.writes.every((call) => !call.input.includes('allow_auto_merge')))
  },
)

test('a refused ruleset holds back auto-merge', options, () => {
  const result = run(['--apply'], { refuse: '/rulesets' })
  assert.equal(result.status, 1)
  assert.ok(result.writes.every((call) => !call.input.includes('allow_auto_merge')))
  assert.match(result.stdout, /refused: turn on auto-merge/)
})

test('a refused ruleset does not stop the next ruleset from being sent', options, () => {
  const result = run(['--apply'], { refuseBody: '"Protect development"' })
  assert.equal(result.status, 1)
  assert.match(result.stdout, /refused: create the ruleset "Protect development"/)
  assert.match(result.stdout, /done: create the ruleset "Protect main"/)
  assert.ok(result.writes.every((call) => !call.input.includes('allow_auto_merge')))
})

test('a refused change is reported and fails the run, and the rest still applies', options, () => {
  const result = run(['--apply', '--topics', 'invoices'], { refuse: '/vulnerability-alerts' })
  assert.equal(result.status, 1)
  assert.match(result.stdout, /refused: turn on Dependabot alerts \(HTTP 422\)/)
  assert.ok(result.writes.some((call) => call.input.includes('allow_auto_merge')))
  assert.match(result.stdout, /done: add topics/)
})

test('an unknown argument is refused before GitHub is called', options, () => {
  const result = run(['--topics=invoices'])
  assert.equal(result.status, 1)
  assert.deepEqual(result.calls, [])
  assert.match(result.stderr, /Usage:/)
})

test('both rulesets protect their branch and require the check job every workflow provides', () => {
  const rulesetsPath = join(repoRoot, '.github/rulesets')
  for (const branch of ['development', 'main']) {
    const ruleset = JSON.parse(readFileSync(join(rulesetsPath, `${branch}.json`), 'utf8'))
    assert.deepEqual(ruleset.conditions.ref_name.include, [`refs/heads/${branch}`])
    assert.deepEqual(ruleset.bypass_actors, [])
    const types = ruleset.rules.map((rule) => rule.type)
    for (const type of ['deletion', 'non_fast_forward', 'pull_request', 'required_status_checks']) {
      assert.ok(types.includes(type), `${branch}.json is missing the ${type} rule`)
    }
    const checks = ruleset.rules.find((rule) => rule.type === 'required_status_checks')
    assert.deepEqual(checks.parameters.required_status_checks, [
      { context: 'check', integration_id: 15368 },
    ])
  }
  // Before setup the starters hold the workflows; after setup the project has its own.
  const workflows = existsSync(join(repoRoot, 'starters'))
    ? readdirSync(join(repoRoot, 'starters')).map((name) =>
        join(repoRoot, 'starters', name, '.github/workflows/check.yml'),
      )
    : [join(repoRoot, '.github/workflows/check.yml')]
  for (const workflow of workflows) {
    assert.match(
      readFileSync(workflow, 'utf8'),
      /^ {4}name: check$/m,
      `${workflow} has no check job`,
    )
  }
})
