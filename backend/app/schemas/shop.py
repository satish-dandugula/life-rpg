from typing import Optional
from pydantic import BaseModel, Field, ConfigDict


class ItemResponse(BaseModel):
    id: int
    name: str
    description: str
    price: int
    rarity: str
    icon: str
    effect_type: str
    effect_value: int

    model_config = ConfigDict(from_attributes=True)


class PurchaseRequest(BaseModel):
    item_id: int


class PurchaseResponse(BaseModel):
    message: str
    item: ItemResponse
    quantity_owned: int
    remaining_gold: int
    transaction_id: int
