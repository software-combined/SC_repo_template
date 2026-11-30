# Testing

This project uses the TypeScript starter: Node.js, pnpm, strict TypeScript,
ESLint, Prettier and Vitest.

## Install and run

```sh
pnpm install
pnpm dev
```

`pnpm dev` starts the web server and restarts it when a file changes. Open
<http://localhost:3000>; you should see `Hello, there!`. To change settings,
copy `.env.example` to `.env`.

## Check

Run this before every commit. It stops at the first failure:

```sh
pnpm check
```

| Step | Command | Fails when |
|---|---|---|
| Format and lint | `pnpm lint` | Code is not formatted or has a lint warning. `pnpm format` fixes most of it |
| Types | `pnpm typecheck` | A strict type check fails |
| Tests | `pnpm test` | A test fails, or line, branch or function coverage of `src/` drops under 80% |
| Boundaries | `pnpm check:boundaries` | An import breaks the direction in [Architecture](ARCHITECTURE.md) or makes a cycle |
| Dead code | `pnpm check:dead-code` | A file, export or package is unused |
| Repository | `pnpm check:repo` | A file or document is too long, a link is broken, code and docs folders do not match, or a plan has no status |

## Tests

- Tests sit next to the code as `<name>.test.ts`, and run with Vitest.
- Test behaviour people rely on, with realistic made-up data.
- Mock only external services, never code in this repository.

## In CI

`.github/workflows/check.yml` runs `pnpm check` on every pull request, in a
job named `check`. The branch rules require it to pass before a merge. If CI
becomes slow, use the `scg-optimise-ci:optimise-ci` skill.

## Before every commit

1. Run `pnpm check`.
2. Run the `scg-review:pre-commit-review` skill. It reviews the change and scans for secrets.
