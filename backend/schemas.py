from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class Product(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str
    brand: str
    name: str
    type: str
    fam: str
    c: str
    s: str
    p: list[int] = Field(min_length=3, max_length=3)
    t: str
    h: str
    b: str
    wx: list[Literal["cold", "cool", "warm", "hot"]]
    day: str
    g: str
    photo: str


class ShopSettings(BaseModel):
    whatsappPhone: str
