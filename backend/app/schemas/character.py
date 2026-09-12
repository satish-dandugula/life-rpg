from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict


class CharacterBase(BaseModel):
    name: str
    level: int = 1
    total_xp: int = 0
    current_xp: int = 0
    gold: int = 0
    intellect: int = 10
    strength: int = 10
    health: int = 10
    discipline: int = 10


class CharacterResponse(CharacterBase):
    id: int
    user_id: int
    next_level_xp: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CharacterUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=100)
