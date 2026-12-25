from pathlib import Path

from fastapi import APIRouter, HTTPException, Query

from backend.catalog import Catalog
from backend.schemas import Product, ShopSettings
from backend.settings import get_shop_settings

PRODUCTS_PATH = Path(__file__).resolve().parent.parent / "raspiv-project" / "products.json"
catalog = Catalog(PRODUCTS_PATH)
router = APIRouter(prefix="/api")


@router.get("/products", response_model=list[Product])
def list_products(
    search: str = Query(default="", max_length=100),
    weather: str = Query(default="", max_length=10),
) -> list[Product]:
    return catalog.list_products(search=search, weather=weather)


@router.get("/products/{product_id}", response_model=Product)
def get_product(product_id: str) -> Product:
    product = catalog.get_product(product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Аромат не найден")
    return product


@router.get("/shop-settings", response_model=ShopSettings, include_in_schema=False)
def shop_settings() -> ShopSettings:
    return get_shop_settings()
