<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/sc-logo-wide-dark.png">
    <img src="docs/assets/sc-logo-wide.png" alt="Software Combined" width="380">
  </picture>
</p>

<h1 align="center">AI-ready repository template</h1>

<p align="center">Start any new project ready for coding agents from the first day.</p>

This template sets up a repository so coding agents can work in it safely. Every
project gets the same layout, rules, checks and branch protection. A person who
is not an engineer can ask an agent for changes, and the repository itself stops
a bad change before it merges. Anyone can use it.

| About the template | Details |
|---|---|
| Who it is for | Anyone starting a new project with a coding agent, technical or not |
| Stacks | TypeScript (default) or Python. Developers can bring another language |
| Maintained by | Software Combined |

## Start a new project

Before you start, you need a GitHub account and a coding agent such as Claude
Code or Codex.

Copy this into your agent, with your own project name:

```text
Create a new private GitHub repository called my-project from the template
software-combined/SC_repo_template, clone it, and follow docs/SETUP.md.
```

The agent asks you three short questions, sets everything up, and opens a first
pull request. You should see a passing check on that pull request.

Developers can select **Use this template** on GitHub, or run the command
below, then ask the agent to follow `docs/SETUP.md`:

```sh
gh repo create my-project --private --clone --template software-combined/SC_repo_template
```

## What every project gets

| Part | What it does |
|---|---|
| `AGENTS.md` | Tells any agent the rules and which guide to read for each task |
| Agent skills | Ponytail for simple code, pre-commit review before every commit, the documentation skill for docs. From the public SC_AI marketplace |
| Domain layout | Code, docs and plans use the same business-area folders, so a change opens few files |
| One check command | Lint, types, tests with 80% coverage, import boundaries, file and document sizes, links |
| GitHub protection | `development` and `main` change only through pull requests with a passing check. Pull requests merge by themselves and clean up their branch |
| Dependabot | Opens weekly pull requests for minor and patch package updates and for GitHub Actions. Major package upgrades are left for a planned change; Dependabot alerts still flag a security fix that needs one |

## How it keeps you safe

- Agents work on a branch and open a pull request. Nobody pushes to `development` or `main`.
- The check runs on every pull request. The pull request merges by itself when the check passes, and waits when it fails.
- Files over 400 lines, documents over 200 lines and broken links fail the check.
- Agents use made-up data and ask before anything that costs money, changes a
  live system, sends a message or deletes data.

## For template maintainers

Each starter lives in `starters/<name>/`. The template's own CI applies every
starter to a fresh copy and runs its full check, so a broken starter cannot
merge. Change the stack-neutral rules in `docs/`, `plans/` and `scripts/`, and
starter tooling in `starters/`. Open pull requests into `development`.

Skipped for now: deployment and preview links. Add a starter step when a
standard hosting target is chosen.
