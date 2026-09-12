def test_two_user_data_isolation(client):
    # Register User A
    res_a = client.post(
        "/api/v1/auth/register",
        json={"username": "user_a", "email": "usera@liferpg.com", "password": "passwordA123", "character_name": "Hero A"}
    ).json()
    token_a = res_a["access_token"]
    headers_a = {"Authorization": f"Bearer {token_a}"}

    # Register User B
    res_b = client.post(
        "/api/v1/auth/register",
        json={"username": "user_b", "email": "userb@liferpg.com", "password": "passwordB123", "character_name": "Hero B"}
    ).json()
    token_b = res_b["access_token"]
    headers_b = {"Authorization": f"Bearer {token_b}"}

    # 1. User A creates a quest
    quest_a = client.post(
        "/api/v1/quests",
        headers=headers_a,
        json={"title": "Secret Mission of A", "category": "Coding", "difficulty": "Hard"}
    ).json()
    quest_a_id = quest_a["id"]

    # 2. User B cannot see User A's quest in their quest list
    quests_b = client.get("/api/v1/quests", headers=headers_b).json()
    assert len(quests_b) == 0

    # 3. User B cannot get User A's quest by ID
    get_res = client.get(f"/api/v1/quests/{quest_a_id}", headers=headers_b)
    assert get_res.status_code == 404

    # 4. User B cannot update User A's quest
    put_res = client.put(
        f"/api/v1/quests/{quest_a_id}",
        headers=headers_b,
        json={"title": "Hacked by B"}
    )
    assert put_res.status_code == 404

    # 5. User B cannot complete User A's quest
    comp_res = client.post(f"/api/v1/quests/{quest_a_id}/complete", headers=headers_b)
    assert comp_res.status_code in [403, 404]

    # 6. User B cannot delete User A's quest
    del_res = client.delete(f"/api/v1/quests/{quest_a_id}", headers=headers_b)
    assert del_res.status_code == 404

    # 7. User A completes quest and buys an item
    client.post(f"/api/v1/quests/{quest_a_id}/complete", headers=headers_a)
    catalog = client.get("/api/v1/shop/items", headers=headers_a).json()
    potion = next(i for i in catalog if i["name"] == "Health Potion")
    client.post(f"/api/v1/shop/items/{potion['id']}/purchase", headers=headers_a)

    inv_a = client.get("/api/v1/inventory", headers=headers_a).json()
    assert len(inv_a) == 1

    # User B's inventory must remain completely empty and isolated
    inv_b = client.get("/api/v1/inventory", headers=headers_b).json()
    assert len(inv_b) == 0

    # User B's history must remain completely empty and isolated
    hist_b = client.get("/api/v1/history", headers=headers_b).json()
    assert len(hist_b) == 0

    # Character isolation check
    char_a = client.get("/api/v1/character", headers=headers_a).json()
    char_b = client.get("/api/v1/character", headers=headers_b).json()
    assert char_a["name"] == "Hero A"
    assert char_b["name"] == "Hero B"
    assert char_a["gold"] == 60  # 110 - 50 = 60
    assert char_b["gold"] == 0
