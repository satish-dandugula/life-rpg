from typing import Tuple
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.models.character import Character
from app.models.item import Item
from app.models.inventory import Inventory
from app.models.transaction import Transaction

DEFAULT_ITEMS = [
    {
        "name": "Health Potion",
        "description": "Restores vitality and permanently increases Health attribute by +10.",
        "price": 50,
        "rarity": "Common",
        "icon": "HeartPulse",
        "effect_type": "Health",
        "effect_value": 10,
    },
    {
        "name": "Focus Elixir",
        "description": "Sharpens concentration and permanently elevates Discipline by +15.",
        "price": 75,
        "rarity": "Uncommon",
        "icon": "Brain",
        "effect_type": "Discipline",
        "effect_value": 15,
    },
    {
        "name": "Strength Tonic",
        "description": "Potent brew enhancing physical resilience and Strength by +20.",
        "price": 100,
        "rarity": "Rare",
        "icon": "Dumbbell",
        "effect_type": "Strength",
        "effect_value": 20,
    },
    {
        "name": "Intellect Scroll",
        "description": "Ancient arcane manuscript infusing your hero with +25 Intellect.",
        "price": 150,
        "rarity": "Epic",
        "icon": "ScrollText",
        "effect_type": "Intellect",
        "effect_value": 25,
    },
    {
        "name": "XP Booster",
        "description": "Radiant celestial crystal infusing your hero with +100 Experience Points.",
        "price": 250,
        "rarity": "Legendary",
        "icon": "Sparkles",
        "effect_type": "XP",
        "effect_value": 100,
    },
]


def seed_default_items(db: Session) -> None:
    """Seed shop catalog if empty."""
    existing_count = db.query(Item).count()
    if existing_count == 0:
        for item_data in DEFAULT_ITEMS:
            item = Item(**item_data)
            db.add(item)
        db.commit()


def purchase_shop_item(db: Session, user_id: int, item_id: int) -> Tuple[Item, int, int, int]:
    """
    Execute atomic shop item purchase:
    1. Authenticate user's character.
    2. Verify item exists.
    3. Check gold sufficiency (reject if character.gold < item.price).
    4. Deduct gold atomically (never negative).
    5. Increment/add to inventory.
    6. Record audit transaction.
    7. Commit atomically.
    """
    # Check if database supports with_for_update (skip on SQLite in tests)
    query = db.query(Character).filter(Character.user_id == user_id)
    try:
        character = query.with_for_update().first()
    except Exception:
        character = query.first()

    if not character:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Character not found for user"
        )

    item = db.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Item not found in the bazaar"
        )

    if character.gold < item.price:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Insufficient Gold! You have {character.gold} Gold, but this item costs {item.price} Gold."
        )

    # 1. Deduct gold
    character.gold -= item.price

    # 2. Add or increment inventory
    inv = (
        db.query(Inventory)
        .filter(Inventory.user_id == user_id, Inventory.item_id == item_id)
        .first()
    )
    if inv:
        inv.quantity += 1
        quantity_owned = inv.quantity
    else:
        inv = Inventory(user_id=user_id, item_id=item_id, quantity=1)
        db.add(inv)
        db.flush()
        quantity_owned = 1

    # 3. Create transaction record
    transaction = Transaction(
        user_id=user_id,
        item_id=item.id,
        transaction_type="shop_purchase",
        amount=-item.price,
    )
    db.add(transaction)

    db.commit()
    db.refresh(character)
    db.refresh(transaction)

    return item, quantity_owned, character.gold, transaction.id
