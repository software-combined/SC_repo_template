# Testing

This project uses the Python starter: uv, Ruff, Pyright, pytest and
Import Linter.

## Install and run

```sh
uv sync
uv run serve
```

`uv run serve` starts the web server. Open <http://localhost:3000>; you should
see `Hello, there!`. To change settings, copy `.env.example` to `.env` and run
`uv run --env-file .env serve`.

## Check

Run this before every commit. It stops at the first failure:

```sh
uv run python scripts/check.py
```

| Step | Command | Fails when |
|---|---|---|
| Format | `uv run ruff format --check .` | Code is not formatted. `uv run ruff format .` fixes it |
| Lint | `uv run ruff check .` | A lint rule fails. `uv run ruff check --fix .` fixes most of it |
| Types | `uv run pyright` | A strict type check fails |
| Tests | `uv run pytest` | A test fails, or coverage of `src/` drops under 80% |
| Boundaries | `uv run lint-imports` | An import breaks the direction in [Architecture](ARCHITECTURE.md), app, adapters or shared skip a domain's public surface, sibling modules import each other in a cycle, or a domain imports network or process modules |
| Repository | `node scripts/check-repo.mjs` | A file or document is too long, a link is broken, code and docs folders do not match, or a plan has no status |

The Repository step needs Node.js 22.18 or newer.

The boundary check does not catch one domain importing another domain's
internals, or a package importing its own submodule in a cycle. Reviewers
check those by hand until a second domain exists (see `pyproject.toml`).

## Tests

- Tests sit next to the code as `<name>_test.py`, and run with pytest.
- Test behaviour people rely on, with realistic made-up data.
- Mock only external services, never code in this repository.

## In CI

`.github/workflows/check.yml` runs the check on every pull request, in a job
named `check`. The branch rules require it to pass before a merge. If CI
becomes slow, use the `scg-optimise-ci:optimise-ci` skill.

## Before every commit

1. Run `uv run python scripts/check.py`.
2. Run the `scg-review:pre-commit-review` skill. It reviews the change and scans for secrets.
