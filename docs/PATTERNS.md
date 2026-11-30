# Patterns

Recurring changes and how to make them. Copy the nearest existing example
rather than inventing a new shape.

## Add a feature

1. Name the domain and subdomain that own it. Reuse one if it fits.
2. Write the business rule in `src/domains/<domain>/<subdomain>/` with a test next to it.
3. Export what other code needs from the domain's public surface (`index.ts` or `__init__.py`).
4. Call it from an entry point in `src/app/`.
5. Update `docs/<domain>/<subdomain>/README.md` and the plan, if there is one.

## Add a domain or subdomain

1. Create the code folder, `src/domains/<domain>/<subdomain>/`.
2. Create `docs/<domain>/README.md` and `docs/<domain>/<subdomain>/README.md`.
   Copy the shape of [the example](example/greeting/README.md).
3. Add a row to the domain table in [Architecture](ARCHITECTURE.md).
4. Run the check command. It fails until code and docs match.

To rename or remove a domain, change the code, docs and plans folders in the
same pull request.

## Connect an external service or store

1. Add one adapter file in `src/adapters/`, named after the service, such as `email-provider.ts`.
2. The adapter turns the service's data into plain values the domain understands.
3. Domains never import the adapter. The entry point passes the result in.
4. Test the adapter against a fake server or recorded sample, not the live service.
5. Put the service address and key name in `.env.example` with a fake value.

## Add a setting

1. Read it in `src/shared/config` and check its value there. Fail with a clear message when it is wrong.
2. Add it to `.env.example` with a safe example value and a one-line comment.

## Add a core guide

Add each guide when the project first gets the part it describes, then add a
row to [the documentation index](README.md) and to `AGENTS.md`.

| The project gets | Add |
|---|---|
| Screens people use | `docs/UI-UX.md`: how screens stay clear, consistent and simple |
| An interface other programs call (API, command line, file format) | `docs/API.md`: naming, errors, paging, retries and versions |
| Stored or exchanged data | `docs/DATA.md`: what is kept, where, its shape and how long |
| Its own database | `docs/DATABASE.md`: schema owner, migrations and safe changes |

## Write a plan

Use [the plan rules](../plans/PLAN_RULES.md) for any change bigger than one
pull request. [The example plan](../plans/example/greeting/001-greeting.md) shows the shape.
