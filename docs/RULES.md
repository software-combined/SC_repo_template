# Rules

Short rules every change follows. The checks in [Testing](TESTING.md) enforce
most of them, so a change that breaks one cannot merge.

## Where code goes

- Business rules go in `src/domains/<domain>/<subdomain>/`. See [Architecture](ARCHITECTURE.md).
- External services and stores sit behind one adapter each in `src/adapters/`.
- Settings are read in one place, `src/shared/config`. List every setting in `.env.example` with a safe example value.
- Add a layer, wrapper or option only when a second real use needs it.

## Size

| Item | Limit |
|---|---|
| Source file | Up to 250 lines is fine. 251 to 400: consider a split. Over 400: the check fails. |
| Markdown document | 200 lines |
| `AGENTS.md` | 40 lines |

Split by responsibility, never by packing lines. An old file that cannot be
split yet may get an entry in `scripts/size-baseline.json`. The entry is a
ceiling: the file may shrink but not grow, and the entry goes once it is under 250.

## Naming

- Folders: lowercase words with hyphens in TypeScript, underscores in Python.
- Files: `kebab-case.ts` in TypeScript, `snake_case.py` in Python.
- Tests sit next to the code: `greeting.test.ts` or `greeting_test.py`.
- Use the business words the people using the project use, the same way every time.

## Branches and commits

- Branch from `development`. Name it `<type>/<short-name>`, such as `feat/invoice-export`.
- Commit subjects use `<type>: <short summary>`. Types: `feat`, `fix`, `refactor`, `test`, `chore`, `docs`.
- Keep a pull request small enough to read in one sitting.
- Turn on auto-merge for every pull request: `gh pr merge --auto --merge --delete-branch`.
  It merges once the check passes and deletes the branch.
- `development` collects finished work. To release, open a pull request from `development`
  into `main` and turn on auto-merge without `--delete-branch`. The branch rules stop
  `development` being deleted.

## Tests and review

- New behaviour comes with a test that would fail if the behaviour broke.
- A bug fix starts with a test that shows the bug.
- Mock only external services, never your own code.
- Every commit passes the check command and the `scg-review:pre-commit-review` skill.
- When a check fails, fix the code. Never weaken a check, test or workflow to make it pass.

## Safety

- Never commit secrets, keys, tokens, customer data or personal details. Use made-up example data.
- Keep real settings in `.env`, which Git ignores.
- Ask the person before an action that costs money, changes a live system, sends a message or deletes data.
