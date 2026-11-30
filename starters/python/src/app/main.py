from app.server import create_app_server
from shared.config import port


def run() -> None:
    listen_port = port()
    server = create_app_server(listen_port)
    print(f"Open http://localhost:{listen_port} in your browser.")
    server.serve_forever()
