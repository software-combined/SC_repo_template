# Agent instructions

Read [README.md](README.md) for what this project does and who uses it. The
person asking for changes may not be an engineer: use plain words, ask when a
request is unclear, and never guess.

## First run

If `docs/SETUP.md` exists and this repository is not `SC_repo_template` itself
(check `git remote get-url origin`), setup is not finished. Follow it first.

## Always

- Load these skills: `scg-ponytail:ponytail` before writing or reviewing code,
  `scg-documentation:documentation` before writing docs, and
  `scg-review:pre-commit-review` before every commit.
- Work on a short-lived branch from `development`, open a pull request into
  `development` and turn on auto-merge: `gh pr merge --auto --merge --delete-branch`.
  It merges by itself once the check passes. Never push to `development` or `main`.
- Run the check command in [Testing](docs/TESTING.md) before every commit. It must pass.
- Put code in its domain and subdomain. Update that area's docs and plan in the
  same pull request.
- Use made-up data in code, tests and docs. Never commit secrets, keys,
  customer data or personal details.
- Ask the person before anything that costs money, changes a live system,
  sends a message or deletes data.

## Read first by task

| If the task touches | Read |
|---|---|
| Where code goes and which way imports point | [Architecture](docs/ARCHITECTURE.md), [Rules](docs/RULES.md) |
| A new feature, domain, adapter, setting or core guide | [Patterns](docs/PATTERNS.md) |
| Tests, checks or CI | [Testing](docs/TESTING.md) |
| A plan or a change bigger than one pull request | [Plan rules](plans/PLAN_RULES.md) |
| One business area | `docs/<domain>/` |
| Anything else | [Documentation index](docs/README.md) |
