def test_register_creates_user_character_and_streak(client):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "username": "adventurer_hero",
            "email": "hero@liferpg.com",
            "password": "strongpassword123",
            "character_name": "Aiden Storm",
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["username"] == "adventurer_hero"
    assert data["user"]["email"] == "hero@liferpg.com"


def test_register_duplicate_email_rejected(client):
    client.post(
        "/api/v1/auth/register",
        json={
            "username": "adventurer1",
            "email": "duplicate@liferpg.com",
            "password": "password123",
        }
    )
    response = client.post(
        "/api/v1/auth/register",
        json={
            "username": "adventurer2",
            "email": "duplicate@liferpg.com",
            "password": "password456",
        }
    )
    assert response.status_code == 400
    assert "email" in response.json()["detail"].lower()


def test_register_duplicate_username_rejected(client):
    client.post(
        "/api/v1/auth/register",
        json={
            "username": "same_hero",
            "email": "first@liferpg.com",
            "password": "password123",
        }
    )
    response = client.post(
        "/api/v1/auth/register",
        json={
            "username": "same_hero",
            "email": "second@liferpg.com",
            "password": "password456",
        }
    )
    assert response.status_code == 400
    assert "username" in response.json()["detail"].lower()


def test_login_valid_credentials(client):
    client.post(
        "/api/v1/auth/register",
        json={
            "username": "logintest",
            "email": "login@liferpg.com",
            "password": "mypassword123",
        }
    )
    response = client.post(
        "/api/v1/auth/login",
        json={
            "username_or_email": "login@liferpg.com",
            "password": "mypassword123",
        }
    )
    assert response.status_code == 200
    assert "access_token" in response.json()


def test_login_invalid_password(client):
    client.post(
        "/api/v1/auth/register",
        json={
            "username": "wrongpass",
            "email": "wrong@liferpg.com",
            "password": "correctpassword",
        }
    )
    response = client.post(
        "/api/v1/auth/login",
        json={
            "username_or_email": "wrong@liferpg.com",
            "password": "badpassword",
        }
    )
    assert response.status_code == 401


def test_get_current_user_profile(client):
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "username": "profileuser",
            "email": "profile@liferpg.com",
            "password": "password123",
            "character_name": "Valiant Knight",
        }
    )
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = client.get("/api/v1/auth/me", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert data["user"]["username"] == "profileuser"
    assert data["character"]["name"] == "Valiant Knight"
    assert data["character"]["level"] == 1
    assert data["character"]["gold"] == 0
    assert data["character"]["current_xp"] == 0
    assert data["character"]["intellect"] == 10
    assert data["character"]["strength"] == 10
    assert data["character"]["health"] == 10
    assert data["character"]["discipline"] == 10
    assert data["streak"]["current_streak"] == 0
