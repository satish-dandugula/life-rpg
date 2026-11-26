import uuid
import pytest
from app.core.security import get_password_hash
from app.models.user import User
from app.models.character import Character
from app.models.streak import Streak
from tests.conftest import TestingSessionLocal


def create_test_admin(username="test_admin", email="admin@liferpg.com", password="AdminPassword123!"):
    db = TestingSessionLocal()
    try:
        user = User(
            username=username,
            email=email,
            password_hash=get_password_hash(password),
            role="admin",
            is_active=True,
        )
        db.add(user)
        db.flush()

        char = Character(
            user_id=user.id,
            name="Grand Arbiter",
            level=10,
            total_xp=5000,
            current_xp=0,
            gold=1000,
        )
        db.add(char)
        streak = Streak(user_id=user.id, current_streak=5, longest_streak=5)
        db.add(streak)
        db.commit()
        db.refresh(user)
        return user
    finally:
        db.close()


def test_normal_user_login_still_works(client):
    # Register normal user
    uid = uuid.uuid4().hex[:6]
    reg_data = {
        "username": f"normal_{uid}",
        "email": f"normal_{uid}@example.com",
        "password": "Password123!",
        "character_name": "Valiant Hero"
    }
    reg_resp = client.post("/api/v1/auth/register", json=reg_data)
    assert reg_resp.status_code == 201

    # Login as normal user on standard login
    login_resp = client.post("/api/v1/auth/login", json={
        "username_or_email": f"normal_{uid}@example.com",
        "password": "Password123!"
    })
    assert login_resp.status_code == 200
    data = login_resp.json()
    assert "access_token" in data
    assert data["user"]["role"] == "user"
    assert data["user"]["is_active"] is True


def test_admin_login_and_privileges(client):
    uid = uuid.uuid4().hex[:6]
    admin_user = create_test_admin(
        username=f"arbiter_{uid}",
        email=f"arbiter_{uid}@liferpg.com",
        password="AdminSecretKey123!"
    )
    assert admin_user.role == "admin"

    # Admin logs into dedicated admin login endpoint
    admin_login_resp = client.post("/api/v1/admin/login", json={
        "email_or_username": f"arbiter_{uid}@liferpg.com",
        "password": "AdminSecretKey123!"
    })
    assert admin_login_resp.status_code == 200
    admin_data = admin_login_resp.json()
    assert "access_token" in admin_data
    assert admin_data["user"]["role"] == "admin"
    admin_token = admin_data["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    # Verify admin profile endpoint
    me_resp = client.get("/api/v1/admin/me", headers=admin_headers)
    assert me_resp.status_code == 200
    assert me_resp.json()["role"] == "admin"

    # Verify admin stats endpoint
    stats_resp = client.get("/api/v1/admin/dashboard/stats", headers=admin_headers)
    assert stats_resp.status_code == 200
    stats = stats_resp.json()
    assert stats["total_registered_users"] >= 1
    assert "daily_active_users" in stats
    assert "total_quests_created" in stats
    assert "total_quests_completed" in stats

    # Verify admin user listing with pagination and search
    users_resp = client.get("/api/v1/admin/users?page=1&page_size=10", headers=admin_headers)
    assert users_resp.status_code == 200
    users_data = users_resp.json()
    assert "items" in users_data
    assert users_data["total"] >= 1
    assert any(u["username"] == f"arbiter_{uid}" for u in users_data["items"])


def test_normal_user_rejected_from_admin_login(client):
    uid = uuid.uuid4().hex[:6]
    # Register normal user
    client.post("/api/v1/auth/register", json={
        "username": f"peasant_{uid}",
        "email": f"peasant_{uid}@example.com",
        "password": "PlayerPass123!"
    })

    # Normal user attempts to log into admin endpoint
    admin_login_attempt = client.post("/api/v1/admin/login", json={
        "email_or_username": f"peasant_{uid}@example.com",
        "password": "PlayerPass123!"
    })
    # Must be 403 Forbidden with proper detail
    assert admin_login_attempt.status_code == 403
    assert "Administrator privileges required" in admin_login_attempt.json()["detail"]


def test_unauthenticated_and_normal_user_cannot_access_admin_apis(client):
    uid = uuid.uuid4().hex[:6]
    # Unauthenticated request -> 401
    unauth_stats = client.get("/api/v1/admin/dashboard/stats")
    assert unauth_stats.status_code == 401

    unauth_users = client.get("/api/v1/admin/users")
    assert unauth_users.status_code == 401

    # Normal user token
    user_login = client.post("/api/v1/auth/register", json={
        "username": f"peasant_{uid}",
        "email": f"peasant_{uid}@example.com",
        "password": "PlayerPass123!"
    })
    user_token = user_login.json()["access_token"]
    user_headers = {"Authorization": f"Bearer {user_token}"}

    # Normal user accessing admin stats -> 403 Forbidden
    norm_stats = client.get("/api/v1/admin/dashboard/stats", headers=user_headers)
    assert norm_stats.status_code == 403
    assert "Administrator privileges required" in norm_stats.json()["detail"]

    # Normal user accessing admin users list -> 403 Forbidden
    norm_users = client.get("/api/v1/admin/users", headers=user_headers)
    assert norm_users.status_code == 403


def test_admin_cannot_deactivate_self_and_can_deactivate_other(client):
    uid = uuid.uuid4().hex[:6]
    admin_user = create_test_admin(
        username=f"arbiter_{uid}",
        email=f"arbiter_{uid}@liferpg.com",
        password="AdminSecretKey123!"
    )

    # Admin login
    admin_login_resp = client.post("/api/v1/admin/login", json={
        "email_or_username": f"arbiter_{uid}@liferpg.com",
        "password": "AdminSecretKey123!"
    })
    admin_token = admin_login_resp.json()["access_token"]
    admin_id = admin_login_resp.json()["user"]["id"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    # Attempt to deactivate self -> 400 Bad Request safeguard
    self_deact = client.patch(
        f"/api/v1/admin/users/{admin_id}/status",
        headers=admin_headers,
        json={"is_active": False}
    )
    assert self_deact.status_code == 400
    assert "Safeguard active" in self_deact.json()["detail"]

    # Register target user to deactivate
    reg_target = client.post("/api/v1/auth/register", json={
        "username": f"rogue_{uid}",
        "email": f"rogue_{uid}@example.com",
        "password": "RoguePassword123!"
    })
    assert reg_target.status_code == 201
    target_id = reg_target.json()["user"]["id"]

    # Admin deactivates target user
    deact_resp = client.patch(
        f"/api/v1/admin/users/{target_id}/status",
        headers=admin_headers,
        json={"is_active": False}
    )
    assert deact_resp.status_code == 200
    assert deact_resp.json()["is_active"] is False

    # Deactivated user cannot log in
    deact_login = client.post("/api/v1/auth/login", json={
        "username_or_email": f"rogue_{uid}@example.com",
        "password": "RoguePassword123!"
    })
    assert deact_login.status_code == 403

    # Admin reactivates target user
    react_resp = client.patch(
        f"/api/v1/admin/users/{target_id}/status",
        headers=admin_headers,
        json={"is_active": True}
    )
    assert react_resp.status_code == 200
    assert react_resp.json()["is_active"] is True

    # Reactivated user can now log in
    react_login = client.post("/api/v1/auth/login", json={
        "username_or_email": f"rogue_{uid}@example.com",
        "password": "RoguePassword123!"
    })
    assert react_login.status_code == 200
