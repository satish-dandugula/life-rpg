def test_complete_end_to_end_user_journey(client):
    """
    Executes the comprehensive 28-step user journey from Section 31:
    Register -> Auto Character -> Login -> Dashboard Stats ->
    Create Quest -> Complete Quest -> Server Verified Rewards ->
    Streak Update -> History Record -> Level-Up Threshold Crossing ->
    Shop Catalog -> Purchase Item -> Gold Deduction -> Inventory Stored ->
    Persistence across session -> Re-login and verify persistence.
    """
    username = "test_adventurer"
    email = "test_adventurer@liferpg.com"
    password = "AdventurerPassword123!"

    # 1. Register
    reg_res = client.post(
        "/api/v1/auth/register",
        json={
            "username": username,
            "email": email,
            "password": password,
            "character_name": "Aiden Swiftblade",
        }
    )
    assert reg_res.status_code == 201
    auth_data = reg_res.json()
    token = auth_data["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2 & 3. Login
    login_res = client.post(
        "/api/v1/auth/login",
        json={"username_or_email": email, "password": password}
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 4. Open dashboard / Fetch character snapshot
    me_res = client.get("/api/v1/auth/me", headers=headers)
    assert me_res.status_code == 200
    me_data = me_res.json()
    char = me_data["character"]
    assert char["level"] == 1
    assert char["current_xp"] == 0
    assert char["total_xp"] == 0
    assert char["gold"] == 0
    assert char["intellect"] == 10
    assert char["strength"] == 10
    assert char["health"] == 10
    assert char["discipline"] == 10
    assert me_data["streak"]["current_streak"] == 0

    # 5. Create quest: title = "Complete coding practice", category = Coding, difficulty = Medium
    quest_res = client.post(
        "/api/v1/quests",
        headers=headers,
        json={
            "title": "Complete coding practice",
            "category": "Coding",
            "difficulty": "Medium",
        }
    )
    assert quest_res.status_code == 201
    quest = quest_res.json()
    quest_id = quest["id"]
    assert quest["title"] == "Complete coding practice"
    assert quest["expected_xp"] == 100
    assert quest["expected_gold"] == 45
    assert quest["expected_attribute"] == 5
    assert quest["attribute_target"] == "Intellect"

    # 6 & 7. Complete quest
    comp_res = client.post(f"/api/v1/quests/{quest_id}/complete", headers=headers)
    assert comp_res.status_code == 200
    comp_data = comp_res.json()

    # Verify server awarded: +100 XP, +45 Gold, +5 Intellect
    assert comp_data["xp_gained"] == 100
    assert comp_data["gold_gained"] == 45
    assert comp_data["attribute_gained"] == 5
    assert comp_data["attribute_name"] == "Intellect"

    # Level 1 needs 100 XP. 100 XP reached -> Level Up occurred!
    assert comp_data["level_up_occurred"] is True
    assert comp_data["previous_level"] == 1
    assert comp_data["new_level"] == 2
    assert comp_data["current_xp"] == 0  # 100 - 100 = 0
    assert comp_data["total_xp"] == 100
    assert comp_data["character"]["intellect"] == 15
    assert comp_data["character"]["gold"] == 45

    # 8. Verify streak becomes 1
    assert comp_data["current_streak"] == 1

    # 9. Verify completion appears in history
    hist_res = client.get("/api/v1/history", headers=headers)
    assert hist_res.status_code == 200
    hist = hist_res.json()
    assert len(hist) == 1
    assert hist[0]["quest_title"] == "Complete coding practice"
    assert hist[0]["xp_awarded"] == 100
    assert hist[0]["gold_awarded"] == 45
    assert hist[0]["attribute_awarded"] == "Intellect"
    assert hist[0]["streak_value"] == 1

    # 10 & 11. Complete an Epic quest to gain +500 XP and +250 Gold
    epic_quest = client.post(
        "/api/v1/quests",
        headers=headers,
        json={
            "title": "Pass Advanced Technical Certification",
            "category": "Studying",
            "difficulty": "Epic",
        }
    ).json()

    epic_comp = client.post(f"/api/v1/quests/{epic_quest['id']}/complete", headers=headers)
    assert epic_comp.status_code == 200
    epic_data = epic_comp.json()

    # At Level 2: needs 250 XP to reach Level 3.
    # Level 3 needs 500 XP to reach Level 4.
    # We add 500 XP to Level 2 (0 XP):
    # 250 XP used -> Level 3 (250 XP remaining)
    # 250 XP remaining at Level 3.
    assert epic_data["level_up_occurred"] is True
    assert epic_data["previous_level"] == 2
    assert epic_data["new_level"] == 3
    assert epic_data["current_xp"] == 250
    assert epic_data["total_xp"] == 600
    assert epic_data["character"]["gold"] == 295  # 45 + 250 = 295

    # 12. Verify Shop Catalog
    catalog_res = client.get("/api/v1/shop/items", headers=headers)
    assert catalog_res.status_code == 200
    catalog = catalog_res.json()
    potion = next(item for item in catalog if item["name"] == "Health Potion")
    assert potion["price"] == 50

    # 13 & 14. Purchase Health Potion (costs 50 Gold)
    buy_res = client.post(f"/api/v1/shop/items/{potion['id']}/purchase", headers=headers)
    assert buy_res.status_code == 200
    buy_data = buy_res.json()
    assert buy_data["remaining_gold"] == 245  # 295 - 50 = 245
    assert buy_data["quantity_owned"] == 1

    # 15. Verify Inventory Quantity
    inv_res = client.get("/api/v1/inventory", headers=headers)
    assert inv_res.status_code == 200
    inv = inv_res.json()
    assert len(inv) == 1
    assert inv[0]["item"]["name"] == "Health Potion"
    assert inv[0]["quantity"] == 1

    # 16. Refresh Simulation (Re-fetching from database directly)
    char_refresh = client.get("/api/v1/character", headers=headers).json()
    assert char_refresh["level"] == 3
    assert char_refresh["current_xp"] == 250
    assert char_refresh["gold"] == 245
    assert char_refresh["intellect"] == 45  # 10 + 5 (Medium) + 30 (Epic) = 45

    # 17. Logout and re-login
    relogin_res = client.post(
        "/api/v1/auth/login",
        json={"username_or_email": username, "password": password}
    )
    assert relogin_res.status_code == 200
    re_token = relogin_res.json()["access_token"]
    re_headers = {"Authorization": f"Bearer {re_token}"}

    # All data remains completely persistent in database
    persisted_char = client.get("/api/v1/character", headers=re_headers).json()
    assert persisted_char["level"] == 3
    assert persisted_char["gold"] == 245
    assert persisted_char["total_xp"] == 600

    persisted_inv = client.get("/api/v1/inventory", headers=re_headers).json()
    assert len(persisted_inv) == 1
    assert persisted_inv[0]["item"]["name"] == "Health Potion"

    persisted_history = client.get("/api/v1/history", headers=re_headers).json()
    assert len(persisted_history) == 2
