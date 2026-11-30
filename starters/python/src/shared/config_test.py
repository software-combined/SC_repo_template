import pytest

from shared.config import read_port


def test_uses_3000_when_port_is_not_set() -> None:
    assert read_port(None) == 3000
    assert read_port("") == 3000


def test_reads_a_valid_port() -> None:
    assert read_port("8080") == 8080


@pytest.mark.parametrize("value", ["abc", "70000", "-1"])
def test_rejects_a_value_that_is_not_a_port(value: str) -> None:
    with pytest.raises(ValueError, match="PORT must be a whole number"):
        read_port(value)
