// Applies the repository's GitHub settings from this repository's files.
// Preview:  node scripts/setup-github.mjs
// Apply:    node scripts/setup-github.mjs --apply [--topics purpose,technology]
// Needs the GitHub CLI (gh), signed in with admin rights on the repository.
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const args = process.argv.slice(2)
const apply = args.includes('--apply')
const topicsIndex = args.indexOf('--topics')
const topicsArg = topicsIndex === -1 ? '' : args[topicsIndex + 1]
const topics = topicsArg ? topicsArg.split(',') : []
const isTopicsValue = (i) => topicsIndex !== -1 && i === topicsIndex + 1
const known = args.every((arg, i) => ['--apply', '--topics'].includes(arg) || isTopicsValue(i))
if (!known || (topicsIndex !== -1 && !topicsArg)) {
  console.error('Usage: node scripts/setup-github.mjs [--apply] [--topics purpose,technology]')
  process.exit(1)
}
let refused = false

// Every gh call runs in this repository's folder without GH_REPO, so it targets this repository.
const ghEnv = { ...process.env }
delete ghEnv.GH_REPO
function gh(ghArgs, input) {
  const run = spawnSync('gh', ghArgs, { cwd: root, env: ghEnv, input, encoding: 'utf8' })
  if (run.error) throw new Error('The GitHub CLI (gh) is not installed or not on the PATH.')
  return { ok: run.status === 0, out: run.stdout.trim(), err: run.stderr.trim() }
}

function report(line) {
  refused ||= line.startsWith('refused')
  console.log(`- ${line}`)
}

// Returns false only when GitHub refused the change.
function step(description, action) {
  if (!apply) {
    report(`would: ${description}`)
    return true
  }
  const run = action()
  report(run.ok ? `done: ${description}` : `refused: ${description} (${run.err || run.out})`)
  return run.ok
}

function api(method, path, body) {
  const apiArgs = ['api', '--method', method, path]
  return body === undefined ? gh(apiArgs) : gh([...apiArgs, '--input', '-'], JSON.stringify(body))
}

const view = gh([
  'repo',
  'view',
  '--json',
  'nameWithOwner,defaultBranchRef,viewerPermission,isTemplate',
])
if (!view.ok) {
  console.error(`Cannot read the GitHub repository: ${view.err}`)
  process.exit(1)
}
const repo = JSON.parse(view.out)
const name = repo.nameWithOwner
const defaultBranch = repo.defaultBranchRef?.name ?? 'main'
if (repo.viewerPermission !== 'ADMIN') {
  console.error(`You need admin rights on ${name}. Ask the repository owner to run this.`)
  process.exit(1)
}
const rulesetsPath = join(root, '.github/rulesets')
const rulesets = readdirSync(rulesetsPath)
  .filter((entry) => entry.endsWith('.json'))
  .map((entry) => JSON.parse(readFileSync(join(rulesetsPath, entry), 'utf8')))
console.log(`${apply ? 'Applying to' : 'Preview for'} ${name}:`)

const development = gh(['api', `repos/${name}/branches/development`])
if (!development.ok && !development.err.includes('HTTP 404')) {
  report(`refused: check whether development exists (${development.err})`)
} else if (!development.ok) {
  step(`create development from ${defaultBranch}`, () => {
    const sha = gh(['api', `repos/${name}/git/ref/heads/${defaultBranch}`, '-q', '.object.sha'])
    if (!sha.ok) return sha
    return api('POST', `repos/${name}/git/refs`, { ref: 'refs/heads/development', sha: sha.out })
  })
}
// A template keeps main as its default: new projects copy only the default branch.
if (defaultBranch !== 'development' && !repo.isTemplate) {
  step('make development the default branch, so pull requests target it', () =>
    api('PATCH', `repos/${name}`, { default_branch: 'development' }),
  )
}
step('turn on secret scanning and push protection', () =>
  api('PATCH', `repos/${name}`, {
    security_and_analysis: {
      secret_scanning: { status: 'enabled' },
      secret_scanning_push_protection: { status: 'enabled' },
    },
  }),
)
step('turn on Dependabot alerts', () => api('PUT', `repos/${name}/vulnerability-alerts`))
step('turn on Dependabot security updates', () =>
  api('PUT', `repos/${name}/automated-security-fixes`),
)

// Without the current list, create-or-update could duplicate a ruleset, so stop instead.
const existing = gh(['api', `repos/${name}/rulesets`])
const current = existing.ok ? JSON.parse(existing.out) : []
if (!existing.ok) report(`refused: read the current rulesets (${existing.err})`)
let rulesetsApplied = existing.ok
for (const ruleset of existing.ok ? rulesets : []) {
  const match = current.find((item) => item.name === ruleset.name)
  const applied = step(`${match ? 'update' : 'create'} the ruleset "${ruleset.name}"`, () =>
    match
      ? api('PUT', `repos/${name}/rulesets/${match.id}`, ruleset)
      : api('POST', `repos/${name}/rulesets`, ruleset),
  )
  rulesetsApplied &&= applied
}

// Auto-merge only waits for the check when the rulesets exist, so hold it back if any were refused.
if (!rulesetsApplied)
  report('refused: turn on auto-merge, because the branch rules are not all in place')
else {
  step('merge pull requests by themselves once checks pass, then delete their branch', () =>
    api('PATCH', `repos/${name}`, { allow_auto_merge: true, delete_branch_on_merge: true }),
  )
}

// Topics are added to the current ones, never replacing them.
const added = topics.map((topic) => topic.trim()).filter(Boolean)
const currentTopics = added.length ? gh(['api', `repos/${name}/topics`, '-q', '.names[]']) : null
if (currentTopics && !currentTopics.ok) {
  report(`refused: read the current topics (${currentTopics.err})`)
} else if (currentTopics) {
  const names = [...new Set([...currentTopics.out.split('\n').filter(Boolean), ...added])]
  step(`add topics: ${added.join(', ')}`, () => api('PUT', `repos/${name}/topics`, { names }))
}

if (!apply) console.log('Run again with --apply to make these changes.')
if (refused) process.exitCode = 1
