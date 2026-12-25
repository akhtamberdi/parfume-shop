import os
import re

from backend.schemas import ShopSettings


def get_shop_settings() -> ShopSettings:
    phone = re.sub(r"\D", "", os.environ.get("WHATSAPP_PHONE", ""))
    if phone and not 8 <= len(phone) <= 15:
        raise ValueError("WHATSAPP_PHONE must contain 8 to 15 digits")
    return ShopSettings(whatsappPhone=phone)
