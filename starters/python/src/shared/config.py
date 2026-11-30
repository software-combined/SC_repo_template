"""The one place that reads settings. List every setting in .env.example."""

import os


def read_port(value: str | None) -> int:
    if not value:
        return 3000
    if not value.isdigit() or not 1 <= int(value) <= 65535:
        raise ValueError(f'PORT must be a whole number from 1 to 65535, not "{value}".')
    return int(value)


def port() -> int:
    return read_port(os.environ.get("PORT"))
