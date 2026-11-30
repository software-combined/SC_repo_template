// Applies one starter during first-time setup, then removes every starter, the
// template's own CI and this script. Usage: node scripts/use-starter.mjs <typescript|python>
import { cpSync, existsSync, readdirSync, rmSync } from 'node:fs'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const startersPath = join(root, 'starters')
const name = process.argv[2]

if (!existsSync(startersPath)) {
  console.error('No starters/ folder: a starter has already been applied.')
  process.exit(1)
}
const available = readdirSync(startersPath, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
if (!available.includes(name)) {
  console.error(`Usage: node scripts/use-starter.mjs <${available.join('|')}>`)
  process.exit(1)
}
if (existsSync(join(root, 'src'))) {
  console.error('src/ already exists. Move it away before applying a starter.')
  process.exit(1)
}

const ignored = new Set(['node_modules', '.venv', 'coverage', '__pycache__'])
cpSync(join(startersPath, name), root, {
  recursive: true,
  filter: (source) => !ignored.has(basename(source)),
})
rmSync(startersPath, { recursive: true })
rmSync(join(root, '.github/workflows/template.yml'), { force: true })
rmSync(join(root, 'scripts/use-starter.mjs'))

console.log(
  `Applied the ${name} starter. Next: run the install and check commands in docs/TESTING.md.`,
)
