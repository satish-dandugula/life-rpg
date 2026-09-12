from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class HistoryResponse(BaseModel):
    id: int
    quest_id: Optional[int]
    quest_title: str
    completed_at: datetime
    xp_awarded: int
    gold_awarded: int
    attribute_awarded: str
    streak_value: int

    model_config = ConfigDict(from_attributes=True)
