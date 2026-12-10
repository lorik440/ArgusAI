def _login(client, email, password):
    r = client.post("/auth/login", json={"email": email, "password": password})
    return r


def _auth(token):
    return {"Authorization": f"Bearer {token}"}


def test_signup_login_me(client):
    r = client.post("/auth/signup", json={
        "email": "Prof@uni.edu", "full_name": "Prof One", "password": "secret123"})
    assert r.status_code == 201, r.text
    assert r.json()["user"]["role"] == "supervisor"
    assert r.json()["user"]["email"] == "prof@uni.edu"

    r = _login(client, "PROF@uni.edu", "secret123")
    assert r.status_code == 200
    token = r.json()["access_token"]

    r = client.get("/auth/me", headers=_auth(token))
    assert r.status_code == 200 and r.json()["full_name"] == "Prof One"


def test_signup_rejects_duplicate_and_wrong_domain(client):
    r = client.post("/auth/signup", json={
        "email": "prof@uni.edu", "full_name": "X", "password": "secret123"})
    assert r.status_code == 409
    r = client.post("/auth/signup", json={
        "email": "a@gmail.com", "full_name": "X", "password": "secret123"})
    assert r.status_code == 422


def test_bad_credentials(client):
    assert _login(client, "prof@uni.edu", "wrongpass").status_code == 401
    assert _login(client, "nobody@uni.edu", "wrongpass").status_code == 401
    assert client.get("/auth/me").status_code == 401
    assert client.get("/auth/me", headers=_auth("garbage")).status_code == 401


def test_change_password(client):
    token = _login(client, "prof@uni.edu", "secret123").json()["access_token"]
    r = client.post("/auth/change-password", headers=_auth(token),
                    json={"current_password": "nope", "new_password": "newsecret123"})
    assert r.status_code == 400
    r = client.post("/auth/change-password", headers=_auth(token),
                    json={"current_password": "secret123", "new_password": "newsecret123"})
    assert r.status_code == 204
    assert _login(client, "prof@uni.edu", "newsecret123").status_code == 200


def test_admin_user_management(client):
    admin = _login(client, "admin@uni.edu", "adminpass123").json()["access_token"]
    prof = _login(client, "prof@uni.edu", "newsecret123").json()["access_token"]

    assert client.get("/users", headers=_auth(prof)).status_code == 403
    users = client.get("/users", headers=_auth(admin)).json()
    assert {u["email"] for u in users} == {"admin@uni.edu", "prof@uni.edu"}

    prof_id = next(u["id"] for u in users if u["email"] == "prof@uni.edu")
    admin_id = next(u["id"] for u in users if u["email"] == "admin@uni.edu")

    # Last admin cannot be removed
    assert client.delete(f"/users/{admin_id}", headers=_auth(admin)).status_code == 400

    # Deactivated users are locked out, including existing tokens
    assert client.delete(f"/users/{prof_id}", headers=_auth(admin)).status_code == 204
    assert client.get("/auth/me", headers=_auth(prof)).status_code == 401
    assert _login(client, "prof@uni.edu", "newsecret123").status_code == 403
