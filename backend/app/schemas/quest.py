from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict
from app.schemas.character import CharacterResponse


class QuestCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    description: Optional[str] = Field(None, max_length=1000)
    category: str = Field(..., max_length=50)
    difficulty: str = Field(..., pattern="^(Easy|Medium|Hard|Epic)$")


class QuestUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=2, max_length=200)
    description: Optional[str] = Field(None, max_length=1000)
    category: Optional[str] = Field(None, max_length=50)
    difficulty: Optional[str] = Field(None, pattern="^(Easy|Medium|Hard|Epic)$")


class QuestResponse(BaseModel):
    id: int
    user_id: int
    title: str
    description: Optional[str]
    category: str
    difficulty: str
    is_completed: bool
    expected_xp: int
    expected_gold: int
    expected_attribute: int
    attribute_target: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class QuestCompleteResponse(BaseModel):
    quest: QuestResponse
    xp_gained: int
    gold_gained: int
    attribute_gained: int
    attribute_name: str
    previous_level: int
    new_level: int
    current_xp: int
    total_xp: int
    xp_required_for_next_level: int
    current_streak: int
    level_up_occurred: bool
    levels_gained: int
    character: CharacterResponse
