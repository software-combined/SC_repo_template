MAX_NAME_LENGTH = 50


def greet(name: str) -> str:
    """Build the greeting the home page shows. See docs/example/greeting/README.md."""
    cleaned = name.strip()[:MAX_NAME_LENGTH]
    return f"Hello, {cleaned or 'there'}!"
