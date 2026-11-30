# Stacks

The repository rules, docs and plans work with any language. A starter adds
the language tooling and wires it to one check command.

## Starters

| Starter | Choose it when | Check command |
|---|---|---|
| TypeScript (default) | You are unsure, or the project has screens or a web API | `pnpm check` |
| Python | The project is data work, automation or scripting, or the team prefers Python | `uv run python scripts/check.py` |

First-time setup applies one with `node scripts/use-starter.mjs <name>`. It
copies the starter into place and removes the others. A project that already
uses a starter keeps it; changing stack later is a planned change.

## Another stack

A developer may use another language. The project must still meet this
contract, so agents and reviewers can rely on it:

1. One check command runs everything below and stops at the first failure.
2. Formatting and lint with zero warnings.
3. Strict type checks, where the language has them.
4. Tests next to the code, with line coverage measured and at least 80%.
5. A boundary check that enforces the import direction in [Architecture](ARCHITECTURE.md).
6. `node scripts/check-repo.mjs` and `node --test "scripts/*.test.mjs"`.
7. `.github/workflows/check.yml` runs the same command in a job named `check`,
   which the branch rules require.
8. A committed lockfile and a `.github/dependabot.yml` entry for the package manager.
9. `docs/TESTING.md` names the commands, and the folder layout keeps
   `src/app`, `src/domains`, `src/adapters` and `src/shared`.

Copy the closest starter's files and replace the tooling. Keep the layout.

## Node.js for everyone

The stack-neutral scripts in `scripts/` need Node.js 22.18 or newer, whatever
the project's language. They use only Node.js itself, with no packages.
