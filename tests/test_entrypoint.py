import os
import unittest
from unittest.mock import patch

from backend.__main__ import main


class EntrypointTests(unittest.TestCase):
    @patch("backend.__main__.uvicorn.run")
    def test_uses_platform_port_when_configured(self, run_server) -> None:
        with patch.dict(os.environ, {"PORT": "10000"}):
            main()

        run_server.assert_called_once_with(
            "backend.main:app",
            host="0.0.0.0",
            port=10000,
        )

    @patch("backend.__main__.uvicorn.run")
    def test_defaults_to_local_container_port(self, run_server) -> None:
        with patch.dict(os.environ):
            os.environ.pop("PORT", None)
            main()

        run_server.assert_called_once_with(
            "backend.main:app",
            host="0.0.0.0",
            port=8000,
        )


if __name__ == "__main__":
    unittest.main()
