import unittest
from pathlib import Path

from backend.catalog import Catalog, normalize_search

ROOT_DIR = Path(__file__).resolve().parents[1]


class CatalogTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.catalog = Catalog(ROOT_DIR / "raspiv-project" / "products.json")

    def test_loads_all_products_with_local_photos(self) -> None:
        products = self.catalog.list_products()

        self.assertEqual(len(products), 15)
        self.assertTrue(all(product.photo.startswith("/photos/") for product in products))

    def test_search_matches_notes_and_normalizes_yo(self) -> None:
        products = self.catalog.list_products(search="черный перец")

        self.assertEqual([product.id for product in products], ["ods"])
        self.assertEqual(normalize_search("Ёлка"), "елка")

    def test_weather_filter_keeps_matching_products(self) -> None:
        products = self.catalog.list_products(weather="hot")

        self.assertEqual({product.id for product in products}, {"isb", "mef"})

    def test_unknown_product_is_not_found(self) -> None:
        self.assertIsNone(self.catalog.get_product("not-a-product"))


if __name__ == "__main__":
    unittest.main()
