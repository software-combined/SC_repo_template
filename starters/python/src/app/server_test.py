import threading
from collections.abc import Iterator
from urllib.error import HTTPError
from urllib.request import urlopen

import pytest

from app.server import create_app_server


@pytest.fixture(scope="module")
def base_url() -> Iterator[str]:
    server = create_app_server(0)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    yield f"http://127.0.0.1:{server.server_address[1]}"
    server.shutdown()
    server.server_close()


def test_shows_the_greeting_on_the_home_page(base_url: str) -> None:
    with urlopen(f"{base_url}/?name=Sam") as response:
        assert response.status == 200
        assert response.read().decode() == "Hello, Sam!"


def test_greets_there_when_no_name_is_given(base_url: str) -> None:
    with urlopen(base_url) as response:
        assert response.read().decode() == "Hello, there!"


def test_answers_404_for_an_unknown_page(base_url: str) -> None:
    with pytest.raises(HTTPError) as error:
        urlopen(f"{base_url}/missing")
    assert error.value.code == 404
