from datetime import date

API = "/api/v1/student"


def weekly_body(**kw):
    body = {"weekStart": date.today().isoformat(), "workCompleted": "Labelled 50 images", "tasksPending": "", "challenges": "",
            "skillsLearned": "Labelling, teamwork", "projectContributions": "", "nextWeekPlan": "Check farm B labels", "evidenceLinks": [], "hours": 5}  # fmt: skip
    return {**body, **kw}


def test_weekly_update_once_per_week(client, auth):
    before = len(client.get(f"{API}/progress/weekly", headers=auth).json())
    r = client.post(f"{API}/progress/weekly", headers=auth, json=weekly_body())
    assert r.status_code == 201 and r.json()["hours"] == 5
    assert len(client.get(f"{API}/progress/weekly", headers=auth).json()) == before + 1
    assert client.post(f"{API}/progress/weekly", headers=auth, json=weekly_body()).status_code == 409


def test_weekly_update_validation(client, auth):
    assert client.post(f"{API}/progress/weekly", headers=auth, json=weekly_body(weekStart="2020-01-06", workCompleted="")).status_code == 422
    assert client.post(f"{API}/progress/weekly", headers=auth, json=weekly_body(weekStart="2999-01-04")).status_code == 422
    assert client.post(f"{API}/progress/weekly", headers=auth, json=weekly_body(weekStart="2020-01-06", hours=200)).status_code == 422
    assert client.post(f"{API}/progress/weekly", headers=auth, json=weekly_body(weekStart="2020-01-06", evidenceLinks=["ftp://x"])).status_code == 422


def test_monthly_view_matches_weekly(client, auth):
    months = client.get(f"{API}/progress/monthly", headers=auth).json()
    weekly = client.get(f"{API}/progress/weekly", headers=auth).json()
    assert sum(m["weeklyUpdates"] for m in months) == len(weekly)
    assert sum(m["hours"] for m in months) == sum(w["hours"] for w in weekly)


def test_event_flow(client, auth):
    assert client.post(f"{API}/events/ev-data-workshop/register", headers=auth, json={"status": "interested"}).json()["myStatus"] == "interested"
    assert client.post(f"{API}/events/ev-data-workshop/register", headers=auth, json={"status": "registered"}).json()["myStatus"] == "registered"
    assert client.post(f"{API}/events/ev-data-workshop/register", headers=auth, json={"status": "attended"}).status_code == 409  # not started


def test_event_evidence_needs_a_link(client, auth):
    assert client.post(f"{API}/events/ev-orientation/register", headers=auth, json={"status": "evidence_submitted", "evidenceLinks": []}).status_code == 409
    r = client.post(f"{API}/events/ev-orientation/register", headers=auth, json={"status": "evidence_submitted", "evidenceLinks": ["https://example.com/photo"]})
    assert r.status_code == 200 and r.json()["myStatus"] == "evidence_submitted" and r.json()["evidenceLinks"] == ["https://example.com/photo"]


def test_event_edge_cases(client, auth):
    assert client.get(f"{API}/events/nope", headers=auth).status_code == 404
    assert client.post(f"{API}/events/nope/register", headers=auth, json={"status": "interested"}).status_code == 404
    assert client.post(f"{API}/events/ev-orientation/register", headers=auth, json={"status": "registered"}).status_code == 409  # already attended
    assert client.post(f"{API}/events/ev-hackathon/register", headers=auth, json={"status": "bogus"}).status_code == 422


def test_profile_update(client, auth):
    r = client.put(f"{API}/profile", headers=auth, json={"bio": "New bio", "skills": ["Python", " Python ", "SQL"]})
    assert r.status_code == 200 and r.json()["skills"] == ["Python", "SQL"] and r.json()["bio"] == "New bio"
    assert r.json()["email"] == "demo.student@example.edu"
    assert client.put(f"{API}/profile", headers=auth, json={"github": "github.com/no-scheme"}).status_code == 422
    assert client.put(f"{API}/profile", headers=auth, json={"phone": "abc"}).status_code == 422
    assert client.put(f"{API}/profile", headers=auth, json={"bio": "x" * 501}).status_code == 422
    # name, email, roll number and role cannot be changed here
    for field in ("name", "email", "rollNumber", "role"):
        assert client.put(f"{API}/profile", headers=auth, json={field: "x"}).status_code == 422


def test_notifications_read_flow(client, auth):
    items = client.get(f"{API}/notifications", headers=auth).json()
    unread = [n for n in items if not n["read"]]
    assert unread
    client.patch(f"{API}/notifications/{unread[0]['id']}/read", headers=auth)
    assert client.get(f"{API}/dashboard", headers=auth).json()["unreadNotifications"] == len(unread) - 1
    assert client.post(f"{API}/notifications/read-all", headers=auth).status_code == 204
    assert all(n["read"] for n in client.get(f"{API}/notifications", headers=auth).json())


def test_report_and_dashboard_agree(client, auth):
    d = client.get(f"{API}/dashboard", headers=auth).json()
    r = client.get(f"{API}/reports", headers=auth).json()
    tasks = client.get(f"{API}/tasks", headers=auth).json()
    assert r["taskStats"]["total"] == len(tasks) == 10
    assert r["totalHours"] == sum(w["hours"] for w in client.get(f"{API}/progress/weekly", headers=auth).json())
    assert d["nextActions"] and d["nextActions"][0]["to"].startswith("/student/")
    assert d["eventsJoined"] == 2 and d["overdueCount"] == 1


def test_achievements(client, auth):
    items = client.get(f"{API}/achievements", headers=auth).json()
    assert [a["title"] for a in items][0] == "Clear checklist" and items[0]["projectTitle"] == "DairyCV"
