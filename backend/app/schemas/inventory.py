from datetime import datetime
from pydantic import BaseModel, ConfigDict
from app.schemas.shop import ItemResponse


class InventoryResponse(BaseModel):
    id: int
    item_id: int
    item: ItemResponse
    quantity: int
    purchased_at: datetime

    model_config = ConfigDict(from_attributes=True)
