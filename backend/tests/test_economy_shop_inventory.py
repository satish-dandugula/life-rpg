def test_shop_catalog_and_insufficient_gold(client):
    reg = client.post(
        "/api/v1/auth/register",
        json={"username": "shopper", "email": "shop@liferpg.com", "password": "password123"}
    )
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Fetch shop catalog
    catalog = client.get("/api/v1/shop/items", headers=headers)
    assert catalog.status_code == 200
    items = catalog.json()
    assert len(items) >= 5
    potion = next(i for i in items if i["name"] == "Health Potion")
    assert potion["price"] == 50

    # 2. Attempt purchase with 0 gold (new user has 0 gold)
    fail_buy = client.post(f"/api/v1/shop/items/{potion['id']}/purchase", headers=headers)
    assert fail_buy.status_code == 400
    assert "insufficient gold" in fail_buy.json()["detail"].lower()


def test_earn_gold_and_successful_purchase(client):
    reg = client.post(
        "/api/v1/auth/register",
        json={"username": "rich_hero", "email": "rich@liferpg.com", "password": "password123"}
    )
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Complete a Hard quest (+110 Gold)
    q = client.post(
        "/api/v1/quests",
        headers=headers,
        json={"title": "Heavy Workout", "category": "Gym", "difficulty": "Hard"}
    ).json()
    client.post(f"/api/v1/quests/{q['id']}/complete", headers=headers)

    # Check character has 110 gold
    me = client.get("/api/v1/character", headers=headers).json()
    assert me["gold"] == 110

    # Purchase Health Potion (50 Gold)
    catalog = client.get("/api/v1/shop/items", headers=headers).json()
    potion = next(i for i in catalog if i["name"] == "Health Potion")

    buy = client.post(f"/api/v1/shop/items/{potion['id']}/purchase", headers=headers)
    assert buy.status_code == 200
    buy_data = buy.json()
    assert buy_data["remaining_gold"] == 60  # 110 - 50 = 60
    assert buy_data["quantity_owned"] == 1

    # Buy another Health Potion
    buy2 = client.post(f"/api/v1/shop/items/{potion['id']}/purchase", headers=headers)
    assert buy2.status_code == 200
    assert buy2.json()["remaining_gold"] == 10  # 60 - 50 = 10
    assert buy2.json()["quantity_owned"] == 2

    # Check inventory endpoint
    inv = client.get("/api/v1/inventory", headers=headers).json()
    assert len(inv) == 1
    assert inv[0]["item"]["name"] == "Health Potion"
    assert inv[0]["quantity"] == 2

    # Check history endpoint
    history = client.get("/api/v1/history", headers=headers).json()
    assert len(history) == 1
    assert history[0]["quest_title"] == "Heavy Workout"
    assert history[0]["gold_awarded"] == 110
    assert history[0]["xp_awarded"] == 250
