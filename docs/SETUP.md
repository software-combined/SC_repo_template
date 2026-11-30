# First-time setup

The agent follows this page once, right after the repository is created from
the template. The last step deletes this page. Explain each step to the person
in plain words, and stop at any step that fails. Maintainers changing the
template itself never run this page.

## 1. Ask the person, in one message

- The project name and, in one sentence, what it should do.
- Who will use it.
- The stack. Recommend TypeScript if they are unsure; developers may pick Python
  or another language ([Stacks](STACKS.md)).

## 2. Check the tools

1. Check `git`, the GitHub CLI `gh` (signed in) and Node.js 22.18 or newer.
2. For TypeScript, check `pnpm` 12 or newer (install it with `npm install -g pnpm`).
   For Python, check `uv`.
3. Check these skills are available: `scg-ponytail:ponytail`,
   `scg-review:pre-commit-review`, `scg-documentation:documentation`,
   `scg-optimise-ci:optimise-ci` and `scg-codebase-readiness:codebase-ai-readiness`.
4. If a skill is missing, install it from the public marketplace. In Codex:

   ```sh
   codex plugin marketplace add software-combined/SC_AI --ref main
   codex plugin add scg-ponytail@scg-agent-plugins
   codex plugin add scg-review@scg-agent-plugins
   codex plugin add scg-documentation@scg-agent-plugins
   ```

   Software Combined staff get the same skills through the SCG Router.

5. If `scg-review` is installed, run its `review-setup` check so the commit
   review hooks work. If a skill cannot be installed, carry on: `AGENTS.md`
   and [Rules](RULES.md) hold the same rules.

## 3. Apply the starter

```sh
node scripts/use-starter.mjs typescript
```

Use `python` instead of `typescript` for Python. Then run the install and check
commands in the new `docs/TESTING.md`. The check must pass before you continue.
For another stack, follow the contract in [Stacks](STACKS.md) instead.

## 4. Make it this project

1. Set the project name in `package.json` or `pyproject.toml`.
2. Replace `README.md` with the skeleton below. Fill every `{{PLACEHOLDER}}`
   and delete rows that do not apply.
3. If the person already named a first business area, rename the `example`
   domain to it in `src/`, `docs/` and `plans/` ([Patterns](PATTERNS.md)).
   Otherwise keep the example until the first feature.

## 5. Protect the repository

This needs admin rights on the GitHub repository. Preview first, show the
person the plan, then apply:

```sh
node scripts/setup-github.mjs
node scripts/setup-github.mjs --apply --topics <purpose>,<main-technology>
```

It creates `development` and makes it the default branch, requires a passing
check on pull requests into `development` and `main`, turns on auto-merge and
branch clean-up, secret scanning, Dependabot alerts and security updates, and
adds topics. Read its output: it says which settings GitHub refused.

## 6. Finish

1. Delete this page, remove its row from [the documentation index](README.md)
   and remove the "First run" section from `AGENTS.md`.
2. Run the check command. It must pass.
3. Create the branch `chore/setup` from `development` and commit with the
   `scg-review:pre-commit-review` skill.
4. Open a pull request into `development`, turn on auto-merge, and tell the
   person what changed.

## README skeleton

Keep the logo block only for a Software Combined project; otherwise delete it.

```markdown
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/sc-logo-wide-dark.png">
    <img src="docs/assets/sc-logo-wide.png" alt="Software Combined" width="380">
  </picture>
</p>

<h1 align="center">{{PROJECT_NAME}}</h1>

<p align="center">{{ONE_SENTENCE_PURPOSE}}</p>

| About the project | Details |
|---|---|
| Who it is for | {{AUDIENCE}} |
| Status | {{CURRENT_STATUS_AND_ANY_LIMIT}} |
| Maintained by | {{ACCOUNTABLE_TEAM}} |

## Get started

1. {{FIRST_STEP}}.
2. {{SECOND_STEP}}.

You should see {{OBSERVABLE_RESULT}}.

## Ask your agent for changes

Describe what you want in plain words. The agent follows `AGENTS.md`: it works
on a branch, runs the checks, and opens a pull request into `development` that
merges by itself once the check passes.

## For maintainers

The check command and test layers are in [Testing](docs/TESTING.md). Rules and
layout are in [Rules](docs/RULES.md) and [Architecture](docs/ARCHITECTURE.md).
To release, open a pull request from `development` into `main` (see [Rules](docs/RULES.md)).
```
