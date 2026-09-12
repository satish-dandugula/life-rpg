from datetime import datetime, timezone
from typing import Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.models.streak import Streak
from app.schemas.streak import StreakResponse
from app.services.streak_service import get_recent_7_days_activity

router = APIRouter()


@router.get("", response_model=StreakResponse)
def get_streak_status(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Any:
    """
    Retrieve current streak metrics and recent 7-day activity map.
    """
    streak = db.query(Streak).filter(Streak.user_id == current_user.id).first()
    if not streak:
        streak = Streak(user_id=current_user.id, current_streak=0, longest_streak=0)
        db.add(streak)
        db.commit()
        db.refresh(streak)

    today = datetime.now(timezone.utc).date()
    recent_7_days = get_recent_7_days_activity(db=db, user_id=current_user.id, reference_date=today)

    return {
        "current_streak": streak.current_streak,
        "longest_streak": streak.longest_streak,
        "last_completion_date": streak.last_completion_date,
        "updated_at": streak.updated_at,
        "recent_7_days": recent_7_days,
    }
