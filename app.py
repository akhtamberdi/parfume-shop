import json
import os
from pathlib import Path
from typing import TypedDict

from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

BASE_DIR = Path(__file__).resolve().parent
SHOP_DIR = BASE_DIR / "raspiv-project"


class Product(TypedDict):
    id: str
    brand: str
    name: str
    type: str
    fam: str
    c: str
    s: str
    p: list[int]
    t: str
    h: str
    b: str
    wx: list[str]
    day: str
    g: str
    photo: str


GENDERS = {"kob": "Мужской", "mef": "Мужской", "her": "Мужской", "amu": "Женский"}


def load_products() -> list[Product]:
    catalog = json.loads((SHOP_DIR / "products.json").read_text(encoding="utf-8"))
    return [
        {
            **product,
            "g": GENDERS.get(product["id"], "Унисекс"),
            "photo": f"/photos/{product['id']}.jpg",
        }
        for product in catalog["products"]
    ]


PRODUCTS = load_products()
PRODUCT_BY_ID = {product["id"]: product for product in PRODUCTS}

app = FastAPI(title="Распив — нишевая парфюмерия")
app.mount(
    "/photos",
    StaticFiles(directory=SHOP_DIR / "photos"),
    name="photos",
)


@app.get("/", include_in_schema=False)
def home() -> FileResponse:
    return FileResponse(SHOP_DIR / "index.html")


@app.get("/api/products")
def list_products(
    search: str = Query(default="", max_length=100),
    weather: str = Query(default="", max_length=10),
) -> list[Product]:
    normalized_search = search.strip().casefold().replace("ё", "е")
    return [
        product
        for product in PRODUCTS
        if (
            not normalized_search
            or normalized_search
            in " ".join(
                [
                    product["brand"],
                    product["name"],
                    product["g"],
                    product["fam"],
                    product["t"],
                    product["h"],
                    product["b"],
                ]
            ).casefold().replace("ё", "е")
        )
        and (not weather or weather in product["wx"])
    ]


@app.get("/api/products/{product_id}")
def get_product(product_id: str) -> Product:
    product = PRODUCT_BY_ID.get(product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Аромат не найден")
    return product


@app.get("/api/shop-settings", include_in_schema=False)
def shop_settings() -> dict[str, str]:
    return {"whatsappPhone": os.environ.get("WHATSAPP_PHONE", "").strip()}
