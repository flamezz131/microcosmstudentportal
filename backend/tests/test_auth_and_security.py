from tests.conftest import login

API = "/api/v1"


def test_health(client):
    assert client.get("/health").json() == {"status": "ok"}


def test_login_works_and_wrong_password_is_refused(client):
    ok = client.post(f"{API}/auth/login", json={"email": "Demo.Student@example.edu", "password": "demo-password-123"})
    assert ok.status_code == 200
    body = ok.json()
    assert body["user"]["role"] == "student" and "passwordHash" not in str(body)
    bad = client.post(f"{API}/auth/login", json={"email": "demo.student@example.edu", "password": "wrong"})
    assert bad.status_code == 401
    nobody = client.post(f"{API}/auth/login", json={"email": "nobody@example.edu", "password": "wrong"})
    assert nobody.status_code == 401 and nobody.json() == bad.json()


def test_student_routes_need_a_valid_token(client):
    assert client.get(f"{API}/student/dashboard").status_code == 401
    assert client.get(f"{API}/student/dashboard", headers={"Authorization": "Bearer nonsense"}).status_code == 401


def test_a_mentor_cannot_use_student_routes(client):
    mentor = login(client, "mentor1@example.edu")
    for path in ("dashboard", "tasks", "profile", "notifications", "events"):
        assert client.get(f"{API}/student/{path}", headers=mentor).status_code == 403


def test_every_student_get_endpoint_answers_with_the_expected_shape(client, auth):
    d = client.get(f"{API}/student/dashboard", headers=auth).json()
    assert {"profile", "tasksDueThisWeek", "activeProjects", "monthlyMilestones", "weeklyChart", "timeline", "nextActions", "unreadNotifications"} <= d.keys()
    assert len(d["weeklyChart"]) == 6 and d["profile"]["name"] == "Demo Student"
    for path in ("profile", "projects", "tasks", "milestones", "progress/weekly", "progress/monthly", "events", "notifications", "reports", "achievements"):
        assert client.get(f"{API}/student/{path}", headers=auth).status_code == 200, path


def test_other_students_data_is_invisible(client, auth):
    titles = [t["title"] for t in client.get(f"{API}/student/tasks", headers=auth).json()]
    assert "Student B private task" not in titles
    other = login(client, "student.b@example.edu")
    other_tasks = client.get(f"{API}/student/tasks", headers=other).json()
    assert [t["title"] for t in other_tasks] == ["Student B private task"]
    # The first student cannot open, change or submit student B's task.
    tid = other_tasks[0]["id"]
    assert client.get(f"{API}/student/tasks/{tid}", headers=auth).status_code == 404
    assert client.patch(f"{API}/student/tasks/{tid}/status", headers=auth, json={"status": "in_progress"}).status_code == 404
    assert client.post(f"{API}/student/tasks/{tid}/submissions", headers=auth, json={"note": "stolen work", "evidenceLinks": []}).status_code == 404
    assert client.post(f"{API}/student/tasks/{tid}/comments", headers=auth, json={"text": "hello"}).status_code == 404
    # A student is not mapped to a project they are not in.
    assert client.get(f"{API}/student/projects/dairycv", headers=other).status_code == 200
    assert client.get(f"{API}/student/projects/elephant-mitigation", headers=other).status_code == 200
    assert client.get(f"{API}/student/projects/humanoid-ai-farmer-assistant", headers=other).status_code == 404


def test_notifications_belong_to_their_owner(client, auth):
    other = login(client, "student.b@example.edu")
    nid = client.get(f"{API}/student/notifications", headers=auth).json()[0]["id"]
    assert client.patch(f"{API}/student/notifications/{nid}/read", headers=other).status_code == 404
    assert client.patch(f"{API}/student/notifications/{nid}/read", headers=auth).json()["read"] is True
    assert client.post(f"{API}/student/notifications/read-all", headers=other).status_code == 204
    assert any(not n["read"] for n in client.get(f"{API}/student/notifications", headers=auth).json())


def test_a_real_deployment_must_set_its_own_secret():
    import pytest

    from app.core.config import DEFAULT_SECRET, Settings

    with pytest.raises(RuntimeError):
        Settings(jwt_secret=DEFAULT_SECRET, demo_mode=False).check_secret()
    with pytest.raises(RuntimeError):
        Settings(jwt_secret="short", demo_mode=False).check_secret()
    Settings(jwt_secret="x" * 40, demo_mode=False).check_secret()
    Settings(jwt_secret=DEFAULT_SECRET, demo_mode=True).check_secret()
