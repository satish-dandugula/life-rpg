from fastapi import APIRouter
from app.api.v1 import (
    auth,
    admin,
    quests,
    character,
    streak,
    shop,
    inventory,
    history,
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(admin.router, prefix="/admin", tags=["Admin Operations"])
api_router.include_router(quests.router, prefix="/quests", tags=["Quests"])
api_router.include_router(character.router, prefix="/character", tags=["Character"])
api_router.include_router(streak.router, prefix="/streak", tags=["Streak"])
api_router.include_router(shop.router, prefix="/shop", tags=["Shop & Bazaar"])
api_router.include_router(inventory.router, prefix="/inventory", tags=["Inventory"])
api_router.include_router(history.router, prefix="/history", tags=["History"])
