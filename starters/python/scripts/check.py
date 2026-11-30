"""Run every check in order and stop at the first failure.

Usage: uv run python scripts/check.py
"""

import subprocess
import sys

STEPS = [
    ("Format", ["ruff", "format", "--check", "."]),
    ("Lint", ["ruff", "check", "."]),
    ("Types", ["pyright"]),
    ("Tests", ["pytest"]),
    ("Boundaries", ["lint-imports"]),
    ("Repository", ["node", "scripts/check-repo.mjs"]),
    ("Repository check tests", ["node", "--test", "scripts/*.test.mjs"]),
]

for name, command in STEPS:
    print(f"\n== {name}: {' '.join(command)}", flush=True)
    if subprocess.run(command).returncode != 0:
        sys.exit(f"\n{name} failed. Fix it, then run the check again.")
print("\nAll checks passed.")
