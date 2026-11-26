from typing import List, Any
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user, record_user_activity
from app.models.user import User
from app.models.item import Item
from app.schemas.shop import ItemResponse, PurchaseRequest, PurchaseResponse
from app.services.economy_service import seed_default_items, purchase_shop_item

router = APIRouter()


@router.get("/items", response_model=List[ItemResponse])
def list_shop_items(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Any:
    """
    List all items available in the RPG Bazaar. Automatically seeds catalog if needed.
    """
    seed_default_items(db)
    items = db.query(Item).order_by(Item.price.asc()).all()
    return items


@router.post("/items/{id}/purchase", response_model=PurchaseResponse)
@router.post("/purchase/{id}", response_model=PurchaseResponse)
def purchase_item_by_path(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Any:
    """
    Purchase item by path parameter ID.
    Enforces atomic transaction, insufficient gold check, and audit logging.
    """
    item, quantity_owned, remaining_gold, transaction_id = purchase_shop_item(
        db=db,
        user_id=current_user.id,
        item_id=id
    )
    record_user_activity(current_user, db)

    return {
        "message": f"Successfully purchased {item.name}! Your inventory has been updated.",
        "item": item,
        "quantity_owned": quantity_owned,
        "remaining_gold": remaining_gold,
        "transaction_id": transaction_id,
    }


@router.post("/purchase", response_model=PurchaseResponse)
def purchase_item_by_body(
    req: PurchaseRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Any:
    """
    Purchase item via JSON request body.
    """
    return purchase_item_by_path(id=req.item_id, current_user=current_user, db=db)
