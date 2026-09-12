def test_quest_crud_lifecycle(client):
    reg = client.post(
        "/api/v1/auth/register",
        json={"username": "questmaster", "email": "quest@liferpg.com", "password": "password123"}
    )
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Create Quest
    create_res = client.post(
        "/api/v1/quests",
        headers=headers,
        json={
            "title": "Build Fullstack App",
            "description": "Implement Life RPG",
            "category": "Coding",
            "difficulty": "Medium",
        }
    )
    assert create_res.status_code == 201
    quest = create_res.json()
    assert quest["title"] == "Build Fullstack App"
    assert quest["category"] == "Coding"
    assert quest["difficulty"] == "Medium"
    assert quest["expected_xp"] == 100
    assert quest["expected_gold"] == 45
    assert quest["expected_attribute"] == 5
    assert quest["attribute_target"] == "Intellect"
    quest_id = quest["id"]

    # 2. List Quests
    list_res = client.get("/api/v1/quests", headers=headers)
    assert list_res.status_code == 200
    assert len(list_res.json()) == 1

    # 3. Update Quest
    update_res = client.put(
        f"/api/v1/quests/{quest_id}",
        headers=headers,
        json={"title": "Master Fullstack Development", "difficulty": "Hard"}
    )
    assert update_res.status_code == 200
    assert update_res.json()["title"] == "Master Fullstack Development"
    assert update_res.json()["expected_xp"] == 250

    # 4. Get Single Quest
    get_res = client.get(f"/api/v1/quests/{quest_id}", headers=headers)
    assert get_res.status_code == 200
    assert get_res.json()["title"] == "Master Fullstack Development"

    # 5. Delete Quest
    del_res = client.delete(f"/api/v1/quests/{quest_id}", headers=headers)
    assert del_res.status_code == 200

    # Verify deleted
    get_again = client.get(f"/api/v1/quests/{quest_id}", headers=headers)
    assert get_again.status_code == 404


def test_quest_completion_rewards_and_attribute_mapping(client):
    reg = client.post(
        "/api/v1/auth/register",
        json={"username": "progression_hero", "email": "prog@liferpg.com", "password": "password123"}
    )
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Test Easy Gym quest -> Strength (+50 XP, +20 Gold, +2 Strength)
    q1 = client.post(
        "/api/v1/quests",
        headers=headers,
        json={"title": "Morning Pushups", "category": "Gym", "difficulty": "Easy"}
    ).json()

    comp1 = client.post(f"/api/v1/quests/{q1['id']}/complete", headers=headers)
    assert comp1.status_code == 200
    data1 = comp1.json()
    assert data1["xp_gained"] == 50
    assert data1["gold_gained"] == 20
    assert data1["attribute_gained"] == 2
    assert data1["attribute_name"] == "Strength"
    assert data1["character"]["strength"] == 12
    assert data1["character"]["gold"] == 20
    assert data1["character"]["current_xp"] == 50
    assert data1["character"]["level"] == 1
    assert data1["current_streak"] == 1


def test_level_up_and_multi_level_progression(client):
    reg = client.post(
        "/api/v1/auth/register",
        json={"username": "ascendant", "email": "ascend@liferpg.com", "password": "password123"}
    )
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Level 1 needs 100 XP to reach Level 2.
    # Level 2 needs 250 XP to reach Level 3.
    # Level 3 needs 500 XP to reach Level 4.
    # Epic quest grants +500 XP.
    # Starting at Level 1, 0 XP:
    # 500 XP:
    # 100 XP used -> Level 2 (remaining: 400 XP)
    # 250 XP used -> Level 3 (remaining: 150 XP)
    # 150 XP stored at Level 3.
    # Level jump: 1 -> 3!

    epic_quest = client.post(
        "/api/v1/quests",
        headers=headers,
        json={"title": "Conquer Boss Exam", "category": "Studying", "difficulty": "Epic"}
    ).json()

    comp = client.post(f"/api/v1/quests/{epic_quest['id']}/complete", headers=headers)
    assert comp.status_code == 200
    res = comp.json()

    assert res["level_up_occurred"] is True
    assert res["previous_level"] == 1
    assert res["new_level"] == 3
    assert res["levels_gained"] == 2
    assert res["current_xp"] == 150
    assert res["total_xp"] == 500
    assert res["gold_gained"] == 250
    assert res["character"]["intellect"] == 40  # 10 base + 30 Epic attribute


def test_cannot_complete_quest_twice(client):
    reg = client.post(
        "/api/v1/auth/register",
        json={"username": "doublecomp", "email": "double@liferpg.com", "password": "password123"}
    )
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    q = client.post(
        "/api/v1/quests",
        headers=headers,
        json={"title": "One Time Task", "category": "Focus", "difficulty": "Medium"}
    ).json()

    first = client.post(f"/api/v1/quests/{q['id']}/complete", headers=headers)
    assert first.status_code == 200

    # Second completion must fail with 400
    second = client.post(f"/api/v1/quests/{q['id']}/complete", headers=headers)
    assert second.status_code == 400
    assert "already" in second.json()["detail"].lower()
