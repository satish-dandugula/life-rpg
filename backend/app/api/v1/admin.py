import math
from typing import Any, Optional
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.api.deps import get_db, get_current_admin_user
from app.core.security import verify_password, create_access_token
from app.models.user import User
from app.models.quest import Quest
from app.models.completion import QuestCompletion
from app.schemas.user import (
    AdminLogin,
    Token,
    UserResponse,
    AdminDashboardStats,
    AdminUserListItem,
    AdminUserListResponse,
    AdminUserStatusUpdate,
)

router = APIRouter()


@router.post("/login", response_model=Token)
def admin_login(
    login_data: AdminLogin,
    db: Session = Depends(get_db)
) -> Any:
    """
    Authenticate an administrator account.
    Rejects normal users with 403 Forbidden even if their password is valid.
    """
    identifier = login_data.email_or_username.strip().lower()

    # Query user by lowercase email or username
    user = (
        db.query(User)
        .filter((func.lower(User.email) == identifier) | (func.lower(User.username) == identifier))
        .first()
    )

    if not user or not verify_password(login_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials. Please verify your administrator email and password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Verify administrator role
    if user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Administrator privileges required.",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This administrator account has been deactivated.",
        )

    # Record verified admin activity
    user.last_active_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(user)

    access_token = create_access_token(subject=user.id)

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user,
    }


@router.get("/me", response_model=UserResponse)
def get_current_admin_profile(
    current_admin: User = Depends(get_current_admin_user),
) -> Any:
    """
    Verify administrator JWT session and return admin profile.
    """
    return current_admin


@router.get("/dashboard/stats", response_model=AdminDashboardStats)
def get_admin_dashboard_stats(
    current_admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
) -> Any:
    """
    Compute real-time authoritative analytics directly from relational database tables.
    """
    now = datetime.now(timezone.utc)
    day_ago = now - timedelta(days=1)
    week_ago = now - timedelta(days=7)
    month_ago = now - timedelta(days=30)

    total_registered_users = db.query(func.count(User.id)).scalar() or 0

    daily_active_users = (
        db.query(func.count(User.id))
        .filter(User.last_active_at >= day_ago)
        .scalar()
        or 0
    )

    weekly_active_users = (
        db.query(func.count(User.id))
        .filter(User.last_active_at >= week_ago)
        .scalar()
        or 0
    )

    monthly_active_users = (
        db.query(func.count(User.id))
        .filter(User.last_active_at >= month_ago)
        .scalar()
        or 0
    )

    total_quests_created = db.query(func.count(Quest.id)).scalar() or 0
    total_quests_completed = db.query(func.count(QuestCompletion.id)).scalar() or 0

    return {
        "total_registered_users": total_registered_users,
        "daily_active_users": daily_active_users,
        "weekly_active_users": weekly_active_users,
        "monthly_active_users": monthly_active_users,
        "total_quests_created": total_quests_created,
        "total_quests_completed": total_quests_completed,
    }


@router.get("/users", response_model=AdminUserListResponse)
def list_admin_users(
    search: Optional[str] = Query(None, description="Search by username or email"),
    status_filter: Optional[str] = Query("all", alias="status", description="all, active, inactive"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(10, ge=1, le=100, description="Items per page"),
    current_admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
) -> Any:
    """
    List registered users with search, status filtering, completion counts, and pagination.
    Passwords and sensitive security hashes are strictly excluded.
    """
    query = db.query(User)

    if search and search.strip():
        term = f"%{search.strip().lower()}%"
        query = query.filter(
            (func.lower(User.username).like(term)) | (func.lower(User.email).like(term))
        )

    if status_filter == "active":
        query = query.filter(User.is_active.is_(True))
    elif status_filter == "inactive":
        query = query.filter(User.is_active.is_(False))

    total = query.count()
    total_pages = math.ceil(total / page_size) if total > 0 else 1

    users_page = (
        query.order_by(User.id.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    items = []
    for u in users_page:
        comp_count = (
            db.query(func.count(QuestCompletion.id))
            .filter(QuestCompletion.user_id == u.id)
            .scalar()
            or 0
        )
        items.append(
            AdminUserListItem(
                id=u.id,
                username=u.username,
                email=u.email,
                role=u.role,
                is_active=u.is_active,
                created_at=u.created_at,
                last_active_at=u.last_active_at,
                completed_quests_count=comp_count,
            )
        )

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
    }


@router.patch("/users/{user_id}/status", response_model=AdminUserListItem)
def update_user_status(
    user_id: int,
    status_update: AdminUserStatusUpdate,
    current_admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
) -> Any:
    """
    Activate or deactivate a user account with safeguards against self-deactivation.
    """
    if user_id == current_admin.id and not status_update.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Safeguard active: You cannot deactivate your own active administrator account.",
        )

    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found.",
        )

    target_user.is_active = status_update.is_active
    db.commit()
    db.refresh(target_user)

    comp_count = (
        db.query(func.count(QuestCompletion.id))
        .filter(QuestCompletion.user_id == target_user.id)
        .scalar()
        or 0
    )

    return AdminUserListItem(
        id=target_user.id,
        username=target_user.username,
        email=target_user.email,
        role=target_user.role,
        is_active=target_user.is_active,
        created_at=target_user.created_at,
        last_active_at=target_user.last_active_at,
        completed_quests_count=comp_count,
    )
