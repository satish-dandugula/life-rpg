from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field, ConfigDict


class UserRegister(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=100)
    character_name: Optional[str] = None


class UserLogin(BaseModel):
    username_or_email: str
    password: str


class AdminLogin(BaseModel):
    email_or_username: str
    password: str


class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    role: str = "user"
    is_active: bool = True
    last_active_at: Optional[datetime] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class TokenPayload(BaseModel):
    sub: Optional[str] = None


class AdminUserListItem(BaseModel):
    id: int
    username: str
    email: str
    role: str
    is_active: bool
    created_at: datetime
    last_active_at: Optional[datetime] = None
    completed_quests_count: int = 0

    model_config = ConfigDict(from_attributes=True)


class AdminUserListResponse(BaseModel):
    items: List[AdminUserListItem]
    total: int
    page: int
    page_size: int
    total_pages: int


class AdminUserStatusUpdate(BaseModel):
    is_active: bool


class AdminDashboardStats(BaseModel):
    total_registered_users: int
    daily_active_users: int
    weekly_active_users: int
    monthly_active_users: int
    total_quests_created: int
    total_quests_completed: int
