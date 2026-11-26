from typing import Any
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user
from app.core.security import get_password_hash, verify_password, create_access_token
from app.models.user import User
from app.models.character import Character
from app.models.streak import Streak
from app.schemas.user import UserRegister, UserLogin, UserResponse, Token
from app.schemas.character import CharacterResponse
from app.services.progression import xp_required_for_level

router = APIRouter()


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(user_in: UserRegister, db: Session = Depends(get_db)) -> Any:
    # Check existing email
    if db.query(User).filter(User.email == user_in.email.lower()).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An adventurer with this email address already exists."
        )

    # Check existing username
    if db.query(User).filter(User.username == user_in.username).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This hero username is already claimed. Choose another name."
        )

    now = datetime.now(timezone.utc)
    user = User(
        username=user_in.username,
        email=user_in.email.lower(),
        password_hash=get_password_hash(user_in.password),
        role="user",
        is_active=True,
        last_active_at=now,
    )
    db.add(user)
    db.flush()

    # 2. Automatically create starter Character
    char_name = user_in.character_name.strip() if user_in.character_name else user.username
    character = Character(
        user_id=user.id,
        name=char_name,
        level=1,
        total_xp=0,
        current_xp=0,
        gold=0,
        intellect=10,
        strength=10,
        health=10,
        discipline=10,
    )
    db.add(character)

    # 3. Automatically create starter Streak
    streak = Streak(
        user_id=user.id,
        current_streak=0,
        longest_streak=0,
        last_completion_date=None,
    )
    db.add(streak)

    db.commit()
    db.refresh(user)

    # 4. Generate JWT access token
    access_token = create_access_token(subject=user.id)

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user,
    }


@router.post("/login", response_model=Token)
def login(
    login_data: UserLogin,
    db: Session = Depends(get_db)
) -> Any:
    """
    Authenticate user via JSON credentials and issue Bearer JWT access token.
    """
    identifier = login_data.username_or_email.strip().lower()
    
    # Check email or username
    user = (
        db.query(User)
        .filter((User.email == identifier) | (User.username == login_data.username_or_email.strip()))
        .first()
    )

    if not user or not verify_password(login_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials. Please verify your email/username and password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account has been deactivated. Please contact an administrator.",
        )

    # Record authenticated activity
    user.last_active_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(user)

    access_token = create_access_token(subject=user.id)

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user,
    }


@router.post("/login/oauth", response_model=Token, include_in_schema=False)
def login_oauth(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
) -> Any:
    """
    OAuth2 standard password form endpoint for Swagger UI authorization.
    """
    identifier = form_data.username.strip().lower()
    user = (
        db.query(User)
        .filter((User.email == identifier) | (User.username == form_data.username.strip()))
        .first()
    )

    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username/email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account has been deactivated. Please contact an administrator.",
        )

    user.last_active_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(user)

    access_token = create_access_token(subject=user.id)

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user,
    }


@router.get("/me")
def get_current_user_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    """
    Fetch the authenticated user's profile and character snapshot.
    """
    character = db.query(Character).filter(Character.user_id == current_user.id).first()
    streak = db.query(Streak).filter(Streak.user_id == current_user.id).first()

    char_dict = None
    if character:
        char_dict = {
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
        "user": {
            "id": current_user.id,
            "username": current_user.username,
            "email": current_user.email,
            "role": current_user.role,
            "is_active": current_user.is_active,
            "last_active_at": current_user.last_active_at,
            "created_at": current_user.created_at,
        },
        "character": char_dict,
        "streak": {
            "current_streak": streak.current_streak if streak else 0,
            "longest_streak": streak.longest_streak if streak else 0,
        }
    }
