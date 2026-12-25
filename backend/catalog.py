import json
from pathlib import Path

from backend.schemas import Product

GENDERS = {
    "kob": "Мужской",
    "mef": "Мужской",
    "her": "Мужской",
    "amu": "Женский",
}


def normalize_search(value: str) -> str:
    return value.strip().casefold().replace("ё", "е")


class Catalog:
    def __init__(self, products_path: Path) -> None:
        raw_catalog = json.loads(products_path.read_text(encoding="utf-8"))
        if not isinstance(raw_catalog, dict) or not isinstance(raw_catalog.get("products"), list):
            raise ValueError("Product catalog must contain a products list")

        self.products = tuple(
            Product.model_validate(
                {
                    **product,
                    "g": GENDERS.get(product["id"], "Унисекс"),
                    "photo": f"/photos/{product['id']}.jpg",
                }
            )
            for product in raw_catalog["products"]
        )
        self.products_by_id = {product.id: product for product in self.products}

    def list_products(self, search: str = "", weather: str = "") -> list[Product]:
        normalized_search = normalize_search(search)
        return [
            product
            for product in self.products
            if (
                not normalized_search
                or normalized_search
                in normalize_search(
                    " ".join(
                        [
                            product.brand,
                            product.name,
                            product.g,
                            product.fam,
                            product.t,
                            product.h,
                            product.b,
                        ]
                    )
                )
            )
            and (not weather or weather in product.wx)
        ]

    def get_product(self, product_id: str) -> Product | None:
        return self.products_by_id.get(product_id)
