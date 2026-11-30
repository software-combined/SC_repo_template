from domains.example.greeting.greeting import greet


def test_greets_the_person_by_name() -> None:
    assert greet("Sam") == "Hello, Sam!"


def test_removes_spaces_around_the_name() -> None:
    assert greet("  Sam  ") == "Hello, Sam!"


def test_uses_there_when_the_name_is_empty() -> None:
    assert greet("   ") == "Hello, there!"


def test_cuts_a_long_name_to_50_characters() -> None:
    assert greet("a" * 80) == f"Hello, {'a' * 50}!"
