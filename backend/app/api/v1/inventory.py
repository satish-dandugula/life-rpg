from typing import List, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.models.inventory import Inventory
from app.schemas.inventory import InventoryResponse

router = APIRouter()


@router.get("", response_model=List[InventoryResponse])
def get_user_inventory(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Any:
    """
    Retrieve all inventory items acquired by the authenticated user.
    Strict tenant isolation: User A cannot see User B's inventory.
    """
    items = (
        db.query(Inventory)
        .filter(Inventory.user_id == current_user.id)
        .order_by(Inventory.purchased_at.desc())
        .all()
    )
    return items
