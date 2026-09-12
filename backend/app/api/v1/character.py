from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.models.character import Character
from app.schemas.character import CharacterResponse, CharacterUpdate
from app.services.progression import xp_required_for_level

router = APIRouter()


@router.get("", response_model=CharacterResponse)
def get_character(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Any:
    """
    Retrieve full RPG character statistics for the authenticated user.
    """
    character = db.query(Character).filter(Character.user_id == current_user.id).first()
    if not character:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Character not found"
        )

    return {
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


@router.put("", response_model=CharacterResponse)
def update_character(
    char_in: CharacterUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Any:
    """
    Update character customization details (e.g. name).
    """
    character = db.query(Character).filter(Character.user_id == current_user.id).first()
    if not character:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Character not found"
        )

    if char_in.name is not None:
        character.name = char_in.name.strip()

    db.commit()
    db.refresh(character)

    return {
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
