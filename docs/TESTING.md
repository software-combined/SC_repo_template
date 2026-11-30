# Testing

No starter has been applied yet, so this repository has only its
stack-neutral checks. [Setup](SETUP.md) applies a starter, which replaces this
page with its own commands.

## Check

```sh
node scripts/check-repo.mjs
node --test "scripts/*.test.mjs"
```

The first command checks file sizes, document sizes, local links, unfilled
placeholders, matching code and docs folders, and plan status lines. The
second runs that script's own tests.
