from typing import List, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.models.completion import QuestCompletion
from app.schemas.history import HistoryResponse

router = APIRouter()


@router.get("", response_model=List[HistoryResponse])
def get_completion_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Any:
    """
    Retrieve chronological chronicle history of completed quests for the authenticated user.
    """
    completions = (
        db.query(QuestCompletion)
        .filter(QuestCompletion.user_id == current_user.id)
        .order_by(QuestCompletion.completed_at.desc())
        .all()
    )

    result = []
    for c in completions:
        title = c.quest.title if c.quest else "Conquered Quest"
        result.append({
            "id": c.id,
            "quest_id": c.quest_id,
            "quest_title": title,
            "completed_at": c.completed_at,
            "xp_awarded": c.xp_awarded,
            "gold_awarded": c.gold_awarded,
            "attribute_awarded": c.attribute_awarded.capitalize(),
            "streak_value": c.streak_value,
        })

    return result
