// Stack-neutral repository checks. Every starter runs this from its check command.
// Usage: node scripts/check-repo.mjs [repository-root]
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const LIMITS = { sourceSoft: 250, sourceHard: 400, markdown: 200, agents: 40 }
const SKIP = new Set([
  '.git',
  'node_modules',
  '.venv',
  'dist',
  'build',
  'coverage',
  'starters',
  '__pycache__',
  '.pytest_cache',
  '.ruff_cache',
  '.mypy_cache',
])
const SOURCE = /\.(ts|tsx|js|jsx|mjs|cjs|py)$/
const PLAN_STATUSES = ['Proposed', 'In progress', 'Done', 'Dropped']
const DOCS_FOLDERS_NOT_DOMAINS = new Set(['assets'])

function listFiles(root, folder = '') {
  const files = []
  for (const entry of readdirSync(join(root, folder), { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue
    const path = folder ? `${folder}/${entry.name}` : entry.name
    if (entry.isDirectory()) files.push(...listFiles(root, path))
    else if (entry.isFile()) files.push(path)
  }
  return files
}

function lineCount(text) {
  if (text === '') return 0
  return text.split('\n').length - (text.endsWith('\n') ? 1 : 0)
}

function subfolders(path) {
  if (!existsSync(path)) return []
  return readdirSync(path, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !SKIP.has(entry.name))
    .map((entry) => entry.name)
}

// Remove fenced and inline code, so examples inside code are not checked as links.
function prose(markdown) {
  return markdown.replace(/^(```|~~~)[\s\S]*?^\1/gm, '').replace(/`[^`\n]*`/g, '')
}

// A link with a broken %-escape is reported as broken, not thrown.
function decodeLink(target) {
  try {
    return decodeURI(target)
  } catch {
    return undefined
  }
}

function checkSizes(root, files, errors, warnings) {
  const baselinePath = join(root, 'scripts/size-baseline.json')
  const baseline = existsSync(baselinePath) ? JSON.parse(readFileSync(baselinePath, 'utf8')) : {}
  for (const file of files.filter((name) => SOURCE.test(name))) {
    const lines = lineCount(readFileSync(join(root, file), 'utf8'))
    const ceiling = baseline[file]
    if (ceiling !== undefined) {
      if (lines > ceiling)
        errors.push(
          `${file} has ${lines} lines, above its baseline ceiling of ${ceiling}. Split it.`,
        )
      else if (lines <= LIMITS.sourceSoft)
        errors.push(
          `${file} is under ${LIMITS.sourceSoft} lines now. Remove it from scripts/size-baseline.json.`,
        )
    } else if (lines > LIMITS.sourceHard) {
      errors.push(
        `${file} has ${lines} lines (limit ${LIMITS.sourceHard}). Split it by responsibility.`,
      )
    } else if (lines > LIMITS.sourceSoft) {
      warnings.push(
        `${file} has ${lines} lines. Consider splitting it before it reaches ${LIMITS.sourceHard}.`,
      )
    }
  }
  for (const file of Object.keys(baseline)) {
    if (!existsSync(join(root, file)))
      errors.push(`scripts/size-baseline.json lists ${file}, which does not exist.`)
  }
}

function checkMarkdown(root, files, errors) {
  for (const file of files.filter((name) => name.endsWith('.md'))) {
    const text = readFileSync(join(root, file), 'utf8')
    const lines = lineCount(text)
    const limit = file === 'AGENTS.md' ? LIMITS.agents : LIMITS.markdown
    if (lines > limit)
      errors.push(`${file} has ${lines} lines (limit ${limit}). Split it by responsibility.`)
    const body = prose(text)
    if (/\{\{[^}]*\}\}/.test(body))
      errors.push(`${file} still has a {{PLACEHOLDER}}. Replace it with real text.`)
    for (const match of body.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      const target = match[1]
      if (/^([a-z]+:|#)/i.test(target)) continue
      const path = decodeLink(target.split('#')[0])
      if (path === undefined || !existsSync(resolve(root, dirname(file), path)))
        errors.push(`${file} links to ${target}, which does not exist.`)
    }
  }
}

function checkMatchingFolders(root, errors) {
  const domainsPath = join(root, 'src/domains')
  if (!existsSync(domainsPath)) return
  const domains = subfolders(domainsPath)
  for (const domain of domains) {
    if (!existsSync(join(root, 'docs', domain, 'README.md'))) {
      errors.push(
        `Domain ${domain} has no docs/${domain}/README.md. Add it (see docs/PATTERNS.md).`,
      )
    }
    for (const sub of subfolders(join(domainsPath, domain))) {
      if (!existsSync(join(root, 'docs', domain, sub, 'README.md'))) {
        errors.push(
          `Subdomain ${domain}/${sub} has no docs/${domain}/${sub}/README.md. Add it (see docs/PATTERNS.md).`,
        )
      }
    }
  }
  for (const folder of subfolders(join(root, 'docs'))) {
    if (DOCS_FOLDERS_NOT_DOMAINS.has(folder)) continue
    if (!domains.includes(folder)) {
      errors.push(
        `docs/${folder}/ has no matching src/domains/${folder}/. Rename or remove one so they match.`,
      )
      continue
    }
    for (const sub of subfolders(join(root, 'docs', folder))) {
      if (!existsSync(join(domainsPath, folder, sub))) {
        errors.push(
          `docs/${folder}/${sub}/ has no matching src/domains/${folder}/${sub}/. Rename or remove one so they match.`,
        )
      }
    }
  }
}

function checkPlans(root, files, errors) {
  const indexPath = join(root, 'plans/README.md')
  const index = existsSync(indexPath) ? readFileSync(indexPath, 'utf8') : ''
  const plans = files
    .filter((name) => /^plans\/.+\.md$/.test(name))
    .filter((name) => !['plans/README.md', 'plans/PLAN_RULES.md'].includes(name))
  for (const plan of plans) {
    const status = readFileSync(join(root, plan), 'utf8')
      .match(/^Status: (.+)$/m)?.[1]
      ?.trim()
    if (!PLAN_STATUSES.includes(status)) {
      errors.push(`${plan} needs a line "Status: ${PLAN_STATUSES.join(' | ')}".`)
    }
    if (!index.includes(`(${plan.slice('plans/'.length)})`))
      errors.push(`${plan} is not listed in plans/README.md.`)
  }
}

export function checkRepo(root) {
  const errors = []
  const warnings = []
  const files = listFiles(root)
  checkSizes(root, files, errors, warnings)
  checkMarkdown(root, files, errors)
  checkMatchingFolders(root, errors)
  checkPlans(root, files, errors)
  return { errors, warnings, checked: files.length }
}

// Compare real paths, so a run through a symlinked folder still runs the checks.
if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))
) {
  const root = resolve(process.argv[2] ?? '.')
  if (!statSync(root).isDirectory()) throw new Error(`Not a folder: ${root}`)
  const { errors, warnings, checked } = checkRepo(root)
  for (const warning of warnings) console.warn(`warning: ${warning}`)
  for (const error of errors) console.error(`error: ${error}`)
  console.log(`check-repo: ${checked} files, ${errors.length} errors, ${warnings.length} warnings`)
  process.exitCode = errors.length ? 1 : 0
}
