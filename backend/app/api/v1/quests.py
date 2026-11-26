from typing import List, Optional, Any
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user, record_user_activity
from app.models.user import User
from app.models.quest import Quest
from app.schemas.quest import (
    QuestCreate,
    QuestUpdate,
    QuestResponse,
    QuestCompleteResponse,
)
from app.services.progression import get_quest_rewards, xp_required_for_level
from app.services.quest_service import complete_quest

router = APIRouter()


def _format_quest_response(quest: Quest) -> dict:
    """Helper to attach server-computed reward estimates to quest payload."""
    rewards = get_quest_rewards(quest.difficulty, quest.category)
    return {
        "id": quest.id,
        "user_id": quest.user_id,
        "title": quest.title,
        "description": quest.description,
        "category": quest.category,
        "difficulty": quest.difficulty,
        "is_completed": quest.is_completed,
        "expected_xp": rewards["xp"],
        "expected_gold": rewards["gold"],
        "expected_attribute": rewards["attribute_value"],
        "attribute_target": rewards["attribute_target"].capitalize(),
        "created_at": quest.created_at,
        "updated_at": quest.updated_at,
    }


@router.get("", response_model=List[QuestResponse])
def get_quests(
    is_completed: Optional[bool] = Query(None, description="Filter by completion status"),
    category: Optional[str] = Query(None, description="Filter by category"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Any:
    """
    Retrieve all quests belonging strictly to the authenticated user.
    """
    query = db.query(Quest).filter(Quest.user_id == current_user.id)

    if is_completed is not None:
        query = query.filter(Quest.is_completed == is_completed)
    if category:
        query = query.filter(Quest.category.ilike(category))

    quests = query.order_by(Quest.is_completed.asc(), Quest.created_at.desc()).all()
    return [_format_quest_response(q) for q in quests]


@router.post("", response_model=QuestResponse, status_code=status.HTTP_201_CREATED)
def create_quest(
    quest_in: QuestCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Any:
    """
    Create a new quest. Rewards are strictly computed server-side.
    """
    quest = Quest(
        user_id=current_user.id,
        title=quest_in.title.strip(),
        description=quest_in.description.strip() if quest_in.description else None,
        category=quest_in.category.strip().capitalize(),
        difficulty=quest_in.difficulty.capitalize(),
        is_completed=False,
    )
    db.add(quest)
    db.commit()
    db.refresh(quest)
    record_user_activity(current_user, db)
    return _format_quest_response(quest)


@router.get("/{id}", response_model=QuestResponse)
def get_quest(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Any:
    """
    Retrieve single quest by ID with strict tenant isolation.
    """
    quest = db.query(Quest).filter(Quest.id == id).first()
    if not quest or quest.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quest not found"
        )
    return _format_quest_response(quest)


@router.put("/{id}", response_model=QuestResponse)
def update_quest(
    id: int,
    quest_in: QuestUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Any:
    """
    Update a pending quest. Completed quests cannot be modified.
    """
    quest = db.query(Quest).filter(Quest.id == id).first()
    if not quest or quest.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quest not found"
        )

    if quest.is_completed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot modify a quest that has already been conquered!"
        )

    if quest_in.title is not None:
        quest.title = quest_in.title.strip()
    if quest_in.description is not None:
        quest.description = quest_in.description.strip() if quest_in.description else None
    if quest_in.category is not None:
        quest.category = quest_in.category.strip().capitalize()
    if quest_in.difficulty is not None:
        quest.difficulty = quest_in.difficulty.capitalize()

    db.commit()
    db.refresh(quest)
    return _format_quest_response(quest)


@router.delete("/{id}", status_code=status.HTTP_200_OK)
def delete_quest(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Any:
    """
    Delete a quest owned by the authenticated user.
    """
    quest = db.query(Quest).filter(Quest.id == id).first()
    if not quest or quest.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quest not found"
        )

    db.delete(quest)
    db.commit()
    return {"message": f"Quest '{quest.title}' deleted successfully", "id": id}


@router.post("/{id}/complete", response_model=QuestCompleteResponse)
def complete_quest_endpoint(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Any:
    """
    Execute authoritative quest completion:
    - Verifies ownership and uncompleted status
    - Grants verified XP, Gold, and Attribute boosts
    - Updates non-linear character level and daily streak
    - Returns comprehensive updated game state
    """
    result = complete_quest(db=db, user_id=current_user.id, quest_id=id)
    record_user_activity(current_user, db)

    formatted_quest = _format_quest_response(result["quest"])
    character = result["character"]
    char_response = {
        "id": character.id,
        "user_id": character.user_id,
        "name": character.name,
        "level": character.level,
        "total_xp": character.total_xp,
        "current_xp": character.current_xp,
        "next_level_xp": xp_required_for_level(character.level),
        "gold": character.gold,
        "intellect": character.intellect,
        "strength": character.strength,
        "health": character.health,
        "discipline": character.discipline,
        "created_at": character.created_at,
        "updated_at": character.updated_at,
    }

    return {
        "quest": formatted_quest,
        "xp_gained": result["xp_gained"],
        "gold_gained": result["gold_gained"],
        "attribute_gained": result["attribute_gained"],
        "attribute_name": result["attribute_name"],
        "previous_level": result["previous_level"],
        "new_level": result["new_level"],
        "current_xp": result["current_xp"],
        "total_xp": result["total_xp"],
        "xp_required_for_next_level": result["xp_required_for_next_level"],
        "current_streak": result["current_streak"],
        "level_up_occurred": result["level_up_occurred"],
        "levels_gained": result["levels_gained"],
        "character": char_response,
    }
