from datetime import datetime, timezone
from typing import Dict, Any
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.models.quest import Quest
from app.models.character import Character
from app.models.streak import Streak
from app.models.completion import QuestCompletion
from app.models.transaction import Transaction
from app.services.progression import (
    get_quest_rewards,
    calculate_level_progression,
    xp_required_for_level
)
from app.services.streak_service import update_user_streak


def complete_quest(db: Session, user_id: int, quest_id: int) -> Dict[str, Any]:
    """
    Atomically complete a quest and grant verified rewards:
    1. Authenticate user & verify quest ownership.
    2. Enforce one-time completion (reject if already completed).
    3. Calculate rewards strictly from backend rules.
    4. Apply XP & calculate level progression (handling multi-level jumps).
    5. Add Gold & update character attributes.
    6. Update daily streak.
    7. Record QuestCompletion & Transaction audit logs.
    8. Commit transaction atomically.
    """
    # 1. Fetch Quest with ownership validation
    quest = db.query(Quest).filter(Quest.id == quest_id).first()
    if not quest:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quest not found"
        )
    
    # Strict Tenant Isolation Check
    if quest.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to access or complete this quest"
        )

    # 2. Check if already completed
    if quest.is_completed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Quest has already been conquered! Repeated completions cannot generate duplicate rewards."
        )

    # Fetch Character & Streak
    character = db.query(Character).filter(Character.user_id == user_id).first()
    if not character:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Character record not found"
        )

    streak = db.query(Streak).filter(Streak.user_id == user_id).first()
    if not streak:
        streak = Streak(user_id=user_id, current_streak=0, longest_streak=0)
        db.add(streak)
        db.flush()

    # 3. Calculate rewards
    rewards = get_quest_rewards(quest.difficulty, quest.category)
    xp_gained = rewards["xp"]
    gold_gained = rewards["gold"]
    attribute_gained = rewards["attribute_value"]
    attribute_target = rewards["attribute_target"]

    # 4. Apply XP & Level Progression
    prev_level, new_level, new_current_xp, level_up_occurred, levels_gained = calculate_level_progression(
        current_level=character.level,
        current_xp=character.current_xp,
        xp_to_add=xp_gained
    )

    character.level = new_level
    character.current_xp = new_current_xp
    character.total_xp += xp_gained

    # 5. Apply Gold & Attributes
    character.gold += gold_gained
    if attribute_target == "intellect":
        character.intellect += attribute_gained
    elif attribute_target == "strength":
        character.strength += attribute_gained
    elif attribute_target == "health":
        character.health += attribute_gained
    elif attribute_target == "discipline":
        character.discipline += attribute_gained

    # 6. Update Streak
    today = datetime.now(timezone.utc).date()
    new_streak = update_user_streak(streak, today)

    # Mark quest as completed
    quest.is_completed = True

    # 7. Create QuestCompletion record
    completion = QuestCompletion(
        quest_id=quest.id,
        user_id=user_id,
        xp_awarded=xp_gained,
        gold_awarded=gold_gained,
        attribute_awarded=attribute_target,
        streak_value=new_streak,
    )
    db.add(completion)

    # 8. Create Transaction log
    transaction = Transaction(
        user_id=user_id,
        item_id=None,
        transaction_type="quest_reward",
        amount=gold_gained,
    )
    db.add(transaction)

    # Commit all mutations atomically
    db.commit()
    db.refresh(quest)
    db.refresh(character)
    db.refresh(streak)

    return {
        "quest": quest,
        "xp_gained": xp_gained,
        "gold_gained": gold_gained,
        "attribute_gained": attribute_gained,
        "attribute_name": attribute_target.capitalize(),
        "previous_level": prev_level,
        "new_level": new_level,
        "current_xp": character.current_xp,
        "total_xp": character.total_xp,
        "xp_required_for_next_level": xp_required_for_level(character.level),
        "current_streak": streak.current_streak,
        "level_up_occurred": level_up_occurred,
        "levels_gained": levels_gained,
        "character": character,
    }
