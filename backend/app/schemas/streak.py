from datetime import date, datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


class DailyActivity(BaseModel):
    date: date
    completed: bool


class StreakResponse(BaseModel):
    current_streak: int
    longest_streak: int
    last_completion_date: Optional[date]
    updated_at: datetime
    recent_7_days: List[DailyActivity]

    model_config = ConfigDict(from_attributes=True)
