"""The example domain's public surface. Code outside this domain imports from here only."""

from domains.example.greeting.greeting import greet

__all__ = ["greet"]
