# Architecture

Code is split by business area first, so a change in one area opens only that
area's files. Update this page when you add, rename or remove a domain.

## Layout

| Folder | What it holds | May import |
|---|---|---|
| `src/app/` | Entry points: the web server, a command line, a scheduled job. Thin: read input, call a domain, return the result. | `domains` (public surface only), `adapters`, `shared` |
| `src/domains/<domain>/<subdomain>/` | Business rules for one area, such as `invoices/approval/`. No network, database or file access. | Its own domain, other domains' public surface, `shared` |
| `src/adapters/` | One file per external service or store, such as a database or an email provider. | `domains` (public surface only), `shared` |
| `src/shared/` | Settings and small helpers used by two or more domains. | Nothing else in `src/` |

Each domain has one public surface: `index.ts` in TypeScript or `__init__.py`
in Python. Code outside the domain imports only from that file.

## Direction

```text
app  ->  adapters  ->  domains  ->  shared
```

Arrows point the only way imports may go. Entry points never import each
other. The boundary check in [Testing](TESTING.md) fails a change that breaks
this direction or adds an import cycle.

## Matching folders

Every domain uses the same name in three places:

| Place | Example |
|---|---|
| Code | `src/domains/example/greeting/` |
| Docs | `docs/example/greeting/README.md` |
| Plans | `plans/example/greeting/` |

The repository check fails when code and docs folders do not match.

## Domains

| Domain | Subdomains | What it owns |
|---|---|---|
| `example` | `greeting` | A sample rule that shows the pattern. Rename or delete it when you add your first real domain. |
