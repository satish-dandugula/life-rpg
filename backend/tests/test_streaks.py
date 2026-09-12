from datetime import date, timedelta
from app.services.streak_service import update_user_streak
from app.models.streak import Streak


def test_streak_logic_unit():
    streak = Streak(user_id=1, current_streak=0, longest_streak=0, last_completion_date=None)

    today = date(2026, 9, 10)
    # 1. First completion
    s1 = update_user_streak(streak, today)
    assert s1 == 1
    assert streak.current_streak == 1
    assert streak.longest_streak == 1

    # 2. Same-day completion (should NOT increment again)
    s2 = update_user_streak(streak, today)
    assert s2 == 1
    assert streak.current_streak == 1
    assert streak.longest_streak == 1

    # 3. Next calendar day (consecutive)
    tomorrow = today + timedelta(days=1)
    s3 = update_user_streak(streak, tomorrow)
    assert s3 == 2
    assert streak.current_streak == 2
    assert streak.longest_streak == 2

    # 4. Missed day (3 days later)
    future = tomorrow + timedelta(days=3)
    s4 = update_user_streak(streak, future)
    assert s4 == 1
    assert streak.current_streak == 1
    assert streak.longest_streak == 2  # Longest streak preserved!


def test_streak_endpoint_same_day_deduplication(client):
    reg = client.post(
        "/api/v1/auth/register",
        json={"username": "streak_tester", "email": "streak@liferpg.com", "password": "password123"}
    )
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Complete first quest today
    q1 = client.post(
        "/api/v1/quests",
        headers=headers,
        json={"title": "Task 1", "category": "Coding", "difficulty": "Easy"}
    ).json()
    res1 = client.post(f"/api/v1/quests/{q1['id']}/complete", headers=headers).json()
    assert res1["current_streak"] == 1

    # Complete second quest today
    q2 = client.post(
        "/api/v1/quests",
        headers=headers,
        json={"title": "Task 2", "category": "Gym", "difficulty": "Easy"}
    ).json()
    res2 = client.post(f"/api/v1/quests/{q2['id']}/complete", headers=headers).json()
    assert res2["current_streak"] == 1  # Still 1 because it is the same day!

    # Check /streak endpoint
    streak_status = client.get("/api/v1/streak", headers=headers).json()
    assert streak_status["current_streak"] == 1
    assert streak_status["longest_streak"] == 1
    assert len(streak_status["recent_7_days"]) == 7
