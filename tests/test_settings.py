import os
import unittest
from unittest.mock import patch

from backend.settings import get_shop_settings


class ShopSettingsTests(unittest.TestCase):
    def test_normalizes_optional_whatsapp_number(self) -> None:
        with patch.dict(os.environ, {"WHATSAPP_PHONE": "12 34-56 78"}):
            settings = get_shop_settings()

        self.assertEqual(settings.whatsappPhone, "12345678")

    def test_rejects_invalid_whatsapp_number(self) -> None:
        with patch.dict(os.environ, {"WHATSAPP_PHONE": "1234"}):
            with self.assertRaises(ValueError):
                get_shop_settings()


if __name__ == "__main__":
    unittest.main()
