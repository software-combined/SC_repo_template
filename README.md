<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/sc-logo-wide-dark.png">
    <img src="docs/assets/sc-logo-wide.png" alt="Software Combined" width="380">
  </picture>
</p>

<h1 align="center">SC repository template</h1>

<p align="center">Start a new project that is set up correctly from the first day.</p>

This template gives every new Software Combined project the same layout,
rules, checks and branch protection. It is built so that a person who is not
an engineer can ask an agent for changes, and the repository itself stops a bad
change before it merges.

| About the template | Details |
|---|---|
| Who it is for | Anyone starting a new project with a coding agent, technical or not |
| Stacks | TypeScript (default) or Python. Developers can bring another language |
| Maintained by | Software Combined technology team |

## Start a new project

Before you start, you need a GitHub account in the Software Combined
organisation and a coding agent such as Claude Code or Codex.

Copy this into your agent, with your own project name:

```text
Create a new private repository called my-project in the software-combined
GitHub organisation from the template software-combined/SC_repo_template,
clone it, and follow docs/SETUP.md.
```

The agent asks you four short questions, sets everything up, and opens a first
pull request. You should see a passing check on that pull request.

Developers can create the repository themselves and then ask the agent to
follow `docs/SETUP.md`:

```sh
gh repo create software-combined/my-project --private --clone \
  --template software-combined/SC_repo_template
```

## What every project gets

| Part | What it does |
|---|---|
| `AGENTS.md` | Tells any agent the rules and which guide to read for each task |
| SCG skills | Ponytail for simple code, pre-commit review before every commit, the documentation skill for docs |
| Domain layout | Code, docs and plans use the same business-area folders, so a change opens few files |
| One check command | Lint, types, tests with 80% coverage, import boundaries, file and document sizes, links |
| GitHub protection | `development` and `main` need pull requests and a passing check; `main` also needs an owner's approval |
| Dependabot | Opens weekly update pull requests for packages and GitHub Actions |

## How it keeps you safe

- Agents work on a branch and open a pull request. Nobody pushes to `development` or `main`.
- The check runs on every pull request. A failing check blocks the merge.
- Files over 400 lines, documents over 200 lines and broken links fail the check.
- Agents use made-up data and ask before anything that costs money, changes a
  live system, sends a message or deletes data.

## For template maintainers

Each starter lives in `starters/<name>/`. The template's own CI applies every
starter to a fresh copy and runs its full check, so a broken starter cannot
merge. Change the stack-neutral rules in `docs/`, `plans/` and `scripts/`, and
starter tooling in `starters/`. Open pull requests into `development`.

Skipped for now: deployment and preview links. Add a starter step when the
organisation picks a standard hosting target.
