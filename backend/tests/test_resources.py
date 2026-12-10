import pytest

KEY = {"X-Internal-Key": "test-internal-key"}


def _token(client, email, password):
    r = client.post("/auth/login", json={"email": email, "password": password})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


@pytest.fixture(scope="module")
def ctx(client):
    admin = _token(client, "admin@uni.edu", "adminpass123")
    sup = {}
    for name in ("sup1", "sup2"):
        r = client.post("/users", headers=admin, json={
            "email": f"{name}@uni.edu", "full_name": name, "password": "suppass123"})
        assert r.status_code == 201, r.text
        sup[name] = (r.json()["id"], _token(client, f"{name}@uni.edu", "suppass123"))
    return {"admin": admin, "sup": sup}


def test_rooms_and_cameras(client, ctx):
    admin, (_, sup1) = ctx["admin"], ctx["sup"]["sup1"]

    assert client.post("/rooms", headers=sup1, json={"name": "X"}).status_code == 403
    r = client.post("/rooms", headers=admin, json={"name": "Hall A", "building": "FIEK", "capacity": 60})
    assert r.status_code == 201
    room_id = r.json()["id"]
    assert client.post("/rooms", headers=admin, json={"name": "Hall A"}).status_code == 409
    assert client.patch(f"/rooms/{room_id}", headers=admin, json={"capacity": 80}).json()["capacity"] == 80

    r = client.post("/cameras", headers=admin, json={
        "name": "Front", "room_id": room_id, "source": "rtsp://user:secret@10.0.0.5:554/1"})
    assert r.status_code == 201
    cam_id = r.json()["id"]
    assert "secret" in r.json()["source"]  # admin sees full URL
    seen_by_sup = client.get(f"/cameras/{cam_id}", headers=sup1).json()["source"]
    assert seen_by_sup == "rtsp://***@10.0.0.5:554/1"
    assert len(client.get(f"/cameras?room_id={room_id}", headers=sup1).json()) == 1
    assert client.post("/cameras", headers=admin, json={
        "name": "Bad", "room_id": 9999, "source": "0"}).status_code == 404

    ctx.update(room_id=room_id, cam_id=cam_id)


def test_students(client, ctx):
    admin = ctx["admin"]
    r = client.post("/students", headers=admin, json={"student_number": "S001", "full_name": "Arta Krasniqi"})
    assert r.status_code == 201
    ctx["student_id"] = r.json()["id"]
    assert client.post("/students", headers=admin, json={
        "student_number": "S001", "full_name": "Dup"}).status_code == 409

    r = client.post("/students/bulk", headers=admin, json=[
        {"student_number": "S001", "full_name": "Dup"},
        {"student_number": "S002", "full_name": "Blerim Gashi"},
        {"student_number": "S003", "full_name": "Drita Berisha", "email": "drita@uni.edu"},
    ])
    assert r.json() == {"created": 2, "skipped_existing": ["S001"]}
    assert [s["student_number"] for s in client.get("/students?q=gashi", headers=admin).json()] == ["S002"]


def test_exams_access_and_lifecycle(client, ctx):
    admin = ctx["admin"]
    sup1_id, sup1 = ctx["sup"]["sup1"]
    _, sup2 = ctx["sup"]["sup2"]

    body = {"title": "Algorithms", "course_code": "CS201", "room_id": ctx["room_id"],
            "start_time": "2026-12-15T09:00:00Z", "end_time": "2026-12-15T11:00:00Z",
            "supervisor_ids": [sup1_id]}
    assert client.post("/exams", headers=sup1, json=body).status_code == 403
    bad = {**body, "end_time": "2026-12-15T08:00:00Z"}
    assert client.post("/exams", headers=admin, json=bad).status_code == 422
    r = client.post("/exams", headers=admin, json=body)
    assert r.status_code == 201, r.text
    exam = r.json()
    assert exam["room"]["name"] == "Hall A" and exam["supervisors"][0]["id"] == sup1_id
    ctx["exam_id"] = exam_id = exam["id"]

    # Only the assigned supervisor can see it
    assert [e["id"] for e in client.get("/exams", headers=sup1).json()] == [exam_id]
    assert client.get("/exams", headers=sup2).json() == []
    assert client.get(f"/exams/{exam_id}", headers=sup2).status_code == 404
    assert client.post(f"/exams/{exam_id}/start", headers=sup2).status_code == 404

    assert client.post(f"/exams/{exam_id}/finish", headers=sup1).status_code == 409
    r = client.post(f"/exams/{exam_id}/start", headers=sup1)
    assert r.json()["status"] == "live" and r.json()["started_at"]
    assert client.post(f"/exams/{exam_id}/start", headers=sup1).status_code == 409
    assert [e["id"] for e in client.get("/exams?status=live", headers=admin).json()] == [exam_id]


def test_events_ingest_and_review(client, ctx):
    admin = ctx["admin"]
    _, sup1 = ctx["sup"]["sup1"]
    _, sup2 = ctx["sup"]["sup2"]
    event = {"camera_id": ctx["cam_id"], "event_type": "phone_detected", "score": 0.8,
             "description": "Phone visible on desk", "student_id": ctx["student_id"],
             "details": {"box": [10, 20, 30, 40]}}

    # Ingest needs the internal key, not a user token
    assert client.post("/events", json=event).status_code == 401
    assert client.post("/events", headers=admin, json=event).status_code == 401
    r = client.post("/events", headers=KEY, json=event)
    assert r.status_code == 201, r.text
    ev = r.json()
    # No exam_id sent: attached to the live exam in the camera's room
    assert ev["exam_id"] == ctx["exam_id"] and ev["status"] == "pending"
    assert ev["student"]["student_number"] == "S001"
    client.post("/events", headers=KEY, json={**event, "event_type": "head_turned", "score": 0.4})

    assert len(client.get(f"/events?exam_id={ctx['exam_id']}", headers=sup1).json()) == 2
    assert client.get("/events", headers=sup2).json() == []
    assert client.get(f"/events/{ev['id']}", headers=sup2).status_code == 404
    assert client.post(f"/events/{ev['id']}/review", headers=sup2,
                       json={"status": "dismissed"}).status_code == 404

    r = client.post(f"/events/{ev['id']}/review", headers=sup1,
                    json={"status": "confirmed", "note": "Phone seen in hand"})
    assert r.json()["status"] == "confirmed" and r.json()["reviewed_by"]["email"] == "sup1@uni.edu"
    assert len(client.get("/events?status=pending", headers=sup1).json()) == 1

    report = client.get(f"/exams/{ctx['exam_id']}/report", headers=sup1).json()
    assert report["total_events"] == 2
    assert report["by_status"] == {"confirmed": 1, "pending": 1}
    assert report["by_type"] == {"phone_detected": 1, "head_turned": 1}

    r = client.post(f"/exams/{ctx['exam_id']}/finish", headers=sup1)
    assert r.json()["status"] == "finished"


def test_deletes_keep_history(client, ctx):
    admin = ctx["admin"]
    # Deleting a student keeps the event but unlinks the student
    assert client.delete(f"/students/{ctx['student_id']}", headers=admin).status_code == 204
    events = client.get(f"/events?exam_id={ctx['exam_id']}", headers=admin).json()
    assert len(events) == 2 and all(e["student"] is None for e in events)
    # Deleting a room keeps its exam, with no room set
    assert client.delete(f"/rooms/{ctx['room_id']}", headers=admin).status_code == 204
    assert client.get(f"/exams/{ctx['exam_id']}", headers=admin).json()["room"] is None
    # Deleting an exam removes its events
    assert client.delete(f"/exams/{ctx['exam_id']}", headers=admin).status_code == 204
    assert client.get(f"/events?exam_id={ctx['exam_id']}", headers=admin).json() == []
