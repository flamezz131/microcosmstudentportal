"""The shared tracker: roles and scope, the review path, accounts, planning and the numbers."""

from datetime import date, timedelta

import pytest

from app.seed import DEMO_PASSWORD
from app.seed_tracker import seed_tracker
from tests.conftest import login

API = "/api/v1"
DASH, ELE, DAIRY, HUM = "sustainability-intelligence-dashboard", "elephant-mitigation", "dairycv", "humanoid-ai-farmer-assistant"
SCORES = {"Technical quality": 4, "Completeness": 5, "Documentation": 3, "Problem solving": 4}


def day(n: int) -> str:
    return (date.today() + timedelta(days=n)).isoformat()


class Api:
    def __init__(self, client, email, portal=None):
        self.client, self.headers = client, login(client, f"{email}@example.edu", portal)

    def __call__(self, method, path, body=None, expect=None):
        r = self.client.request(method, API + path, headers=self.headers, json=body)
        assert (r.status_code == expect) if expect else r.is_success, f"{method} {path}: {r.status_code} {r.text}"
        return r.json() if r.content else None


@pytest.fixture()
def as_(client):
    from app.core.database import get_db
    from app.main import app

    gen = app.dependency_overrides[get_db]()
    db = next(gen)
    seed_tracker(db, DEMO_PASSWORD)
    gen.close()
    cache = {}

    def get(email, portal=None) -> Api:
        if (email, portal) not in cache:
            cache[email, portal] = Api(client, email, portal)
        return cache[email, portal]

    return get


def test_everyone_sees_only_their_own_projects(as_):
    assert len(as_("admin")("GET", "/projects")) == 5
    assert {p["id"]: p["myRole"] for p in as_("lead1")("GET", "/projects")} == {DASH: "lead"}
    assert {p["id"]: p["myRole"] for p in as_("mentor1")("GET", "/projects")} == {ELE: "mentor", DAIRY: "mentor"}
    as_("lead1")("GET", f"/projects/{DAIRY}", expect=404)
    dairy_task = as_("admin")("GET", f"/tasks?project_id={DAIRY}")[0]["id"]
    as_("lead1")("GET", f"/tasks/{dairy_task}", expect=404)
    as_("lead1")("GET", f"/tasks?project_id={DAIRY}", expect=404)
    # A member sees their own tasks and no list of people.
    student = as_("student.c")
    assert {t["student"]["name"] for t in student("GET", "/tasks")} == {"Student C"}
    assert {t["student"]["name"] for t in student("GET", f"/projects/{DASH}")["taskList"]} == {"Student C"}
    for path in ("/people", "/people/available", "/overview", "/analytics", "/reviews/queue", "/audit-logs"):
        student("GET", path, expect=403)


def test_each_portal_admits_only_its_own_people(client, as_):
    def sign_in(email, portal):
        return client.post(f"{API}/auth/login", json={"email": f"{email}@example.edu", "password": DEMO_PASSWORD, "portal": portal})

    allowed = {"demo.student": {"student"}, "lead1": {"student"}, "mentor1": {"mentor"}, "admin": {"admin"}, "student.mentor": {"student", "mentor"}}
    nobody = client.post(f"{API}/auth/login", json={"email": "nobody@example.edu", "password": "x"})
    for email, portals in allowed.items():
        for portal in ("student", "mentor", "admin"):
            res = sign_in(email, portal)
            assert (res.status_code == 200) == (portal in portals), (email, portal)
            if portal not in portals:  # nothing tells a visitor that the account exists elsewhere
                assert res.status_code == 401 and res.json() == nobody.json()


def test_a_student_mentor_has_mentor_rights_only_in_the_mentor_portal(as_):
    here, there = as_("student.mentor", "student"), as_("student.mentor", "mentor")
    assert {p["id"]: p["myRole"] for p in here("GET", "/projects")} == {DASH: "member", DAIRY: "member", ELE: "lead"}
    assert {p["id"]: p["myRole"] for p in there("GET", "/projects")} == {DASH: "member", DAIRY: "member", ELE: "lead", HUM: "mentor"}
    here("GET", f"/projects/{HUM}", expect=404)
    assert HUM not in {p["id"] for p in here("GET", "/student/projects")}
    me = there("GET", "/me")
    assert me["designation"] == "student_mentor" and [len(me[k]) for k in ("leads", "mentors", "works")] == [1, 1, 2]
    team = as_("mentor1")("GET", f"/people?project_id={DAIRY}")
    assert next(p for p in team if p["name"] == "Demo Student")["numbers"]["tasks"] == 4  # not the Elephant project's tasks
    as_("mentor1")("GET", f"/people?project_id={DASH}", expect=404)
    # Scopes keep the three hats apart.
    assert {p["id"] for p in there("GET", "/projects?scope=mentor")} == {HUM}
    assert {p["id"] for p in there("GET", "/projects?scope=lead")} == {ELE}
    assert {t["student"]["name"] for t in there("GET", "/tasks?scope=mine")} == {"Student Mentor"}
    assert {t["projectId"] for t in there("GET", "/tasks?scope=lead")} == {ELE}
    # In a project where they are only a member they still see only their own work.
    assert {t["student"]["name"] for t in there("GET", f"/tasks?project_id={DASH}")} == {"Student Mentor"}
    there("POST", "/tasks", {"projectId": DASH, "title": "Not mine to give", "dueDate": day(1), "studentIds": ["x"]}, expect=403)


def test_the_mentor_portal_closes_when_the_mentored_project_ends(client, as_):
    creds = {"email": "student.mentor@example.edu", "password": DEMO_PASSWORD, "portal": "mentor"}
    assert client.post(f"{API}/auth/login", json=creds).status_code == 200
    as_("admin")("POST", f"/projects/{HUM}/archive", {"archived": True})
    assert client.post(f"{API}/auth/login", json=creds).status_code == 401
    assert client.post(f"{API}/auth/login", json={**creds, "portal": "student"}).status_code == 200
    row = next(p for p in as_("admin")("GET", "/people") if p["name"] == "Student Mentor")
    assert row["designation"] == "team_lead" and [x["running"] for x in row["projects"] if x["id"] == HUM] == [False]


def test_the_leads_own_work_goes_straight_to_the_mentor(as_):
    mentor, lead = as_("mentor2"), as_("lead1")
    me = lead("GET", "/me")["id"]
    t = mentor("POST", "/tasks", {"projectId": DASH, "title": "Daily: check the meters", "dueDate": day(0), "studentIds": [me]})[0]
    lead("PATCH", f"/student/tasks/{t['id']}/status", {"status": "in_progress"})
    lead("POST", f"/student/tasks/{t['id']}/submissions", {"note": "All meters read", "evidenceLinks": []})
    assert lead("GET", f"/tasks/{t['id']}")["reviewStage"] == "mentor"
    lead("POST", f"/tasks/{t['id']}/review", {"decision": "approved"}, expect=403)
    assert mentor("POST", f"/tasks/{t['id']}/review", {"decision": "approved", "scores": SCORES})["status"] == "approved"


def test_weekly_project_report(as_):
    lead, mentor, member = as_("lead1"), as_("mentor2"), as_("student.c")
    path = f"/projects/{DASH}/report"
    body = {"weekStart": day(0), "completed": "Finished the energy chart tests", "nextPlan": "Start the export"}
    member("PUT", path, body, expect=403)
    mentor("PUT", path, body, expect=403)
    lead("PUT", path, {**body, "weekStart": day(8)}, expect=422)
    r = lead("PUT", path, body)
    assert r["numbers"]["team"] == 6 and r["canReview"] is False
    assert lead("PUT", path, {**body, "completed": "Finished the energy chart and water tests"})["id"] == r["id"]  # corrected, not doubled
    assert next(x for x in mentor("GET", "/project-reports") if x["id"] == r["id"])["canReview"] is True
    assert r["id"] in {x["id"] for x in member("GET", "/project-reports")}
    as_("mentor1")("POST", f"/project-reports/{r['id']}/feedback", {"text": "Not mine"}, expect=404)
    lead("POST", f"/project-reports/{r['id']}/feedback", {"text": "Well done me"}, expect=403)
    assert mentor("POST", f"/project-reports/{r['id']}/feedback", {"text": "Clear report"})["feedback"] == "Clear report"
    lead("PUT", path, body, expect=409)
    assert r["id"] not in {x["id"] for x in as_("student.e")("GET", "/project-reports")}


def test_task_goes_from_assignment_to_leader_to_mentor_to_approved(as_):
    leader, mentor, admin = as_("lead1"), as_("mentor2"), as_("admin")
    team = {p["name"]: p["id"] for p in leader("GET", f"/projects/{DASH}")["team"]}
    before = leader("GET", f"/projects/{DASH}")
    made = leader("POST", "/tasks", {"projectId": DASH, "title": "Measure page speed", "dueDate": day(5), "studentIds": [team["Student C"], team["Student F"]]})
    assert len(made) == 2 and made[0]["groupId"] == made[1]["groupId"]
    tid = next(t["id"] for t in made if t["student"]["name"] == "Student C")
    student = as_("student.c")
    assert any(n["title"] == "New task" and n["link"] == f"/tasks/{tid}" for n in student("GET", "/notifications"))
    # Reported percentages never move verified progress.
    student("PATCH", f"/student/tasks/{tid}/status", {"status": "in_progress", "progress": 90})
    assert leader("GET", f"/projects/{DASH}")["approvedTasks"] == before["approvedTasks"]
    leader("POST", f"/tasks/{tid}/review", {"decision": "approved"}, expect=409)  # nothing handed in yet
    student("POST", f"/student/tasks/{tid}/submissions", {"note": "Measured on three pages", "evidenceLinks": []})
    mentor("POST", f"/tasks/{tid}/review", {"decision": "approved", "scores": SCORES}, expect=403)  # the team lead goes first
    leader("POST", f"/tasks/{tid}/review", {"decision": "needs_changes", "text": ""}, expect=422)
    assert leader("POST", f"/tasks/{tid}/review", {"decision": "needs_changes", "text": "Add the numbers"})["status"] == "needs_changes"
    student("POST", f"/student/tasks/{tid}/submissions", {"note": "Numbers added", "evidenceLinks": []})
    t = leader("POST", f"/tasks/{tid}/review", {"decision": "approved", "text": "Looks right"})
    assert t["status"] == "submitted" and t["reviewStage"] == "mentor"
    assert tid in {x["id"] for x in mentor("GET", "/reviews/queue")} and tid not in {x["id"] for x in leader("GET", "/reviews/queue")}
    mentor("POST", f"/tasks/{tid}/review", {"decision": "approved"}, expect=422)  # scores are needed
    mentor("POST", f"/tasks/{tid}/review", {"decision": "approved", "scores": {**SCORES, "Completeness": 9}}, expect=422)
    t = mentor("POST", f"/tasks/{tid}/review", {"decision": "approved", "text": "Good", "scores": SCORES})
    assert t["status"] == "approved" and [r["stage"] for r in t["reviews"]] == ["leader", "leader", "mentor"] and len(t["submissions"]) == 2
    # Only this student's copy of the group task is approved.
    assert {g["status"] for g in t["group"]} == {"approved", "assigned"}
    assert leader("GET", f"/projects/{DASH}")["approvedTasks"] == before["approvedTasks"] + 1
    admin("POST", f"/tasks/{tid}/review", {"decision": "approved"}, expect=409)  # already approved
    leader("PATCH", f"/tasks/{tid}", {"title": "Another title"}, expect=409)
    leader("DELETE", f"/tasks/{tid}", expect=409)


def test_document_versions_and_deliverable_approval(as_):
    student, leader, mentor = as_("student.f"), as_("lead1"), as_("mentor2")
    out = next(d for d in student("GET", f"/projects/{DASH}")["deliverableList"] if d["title"] == "Tested dashboard release")
    body = {"projectId": DASH, "title": "Release notes", "deliverableId": out["id"], "links": ["https://example.com/v1"], "note": "First"}
    student("POST", "/documents", {**body, "links": []}, expect=422)
    doc = student("POST", "/documents", body)
    path = f"/documents/{doc['id']}"
    assert doc["status"] == "leader_review" and doc["kind"] == "deliverable"
    student("POST", f"{path}/versions", {"links": ["https://example.com/v2"]}, expect=409)
    leader("POST", f"{path}/review", {"decision": "needs_changes", "text": "Add the test results"})
    doc = student("POST", f"{path}/versions", {"links": ["https://example.com/v2"], "note": "Results added"})
    assert doc["version"] == 2 and doc["versions"][0]["links"] == ["https://example.com/v1"]
    leader("POST", f"{path}/review", {"decision": "approved"})
    doc = mentor("POST", f"{path}/review", {"decision": "approved", "scores": SCORES})
    assert doc["status"] == "approved" and [r["version"] for r in doc["reviews"]] == [1, 2, 2]
    assert next(d for d in leader("GET", f"/projects/{DASH}")["deliverableList"] if d["id"] == out["id"])["state"] == "approved"
    as_("student.c")("GET", path, expect=404)
    as_("lead2")("GET", path, expect=404)
    assert doc["id"] in {d["id"] for p in student("GET", "/people/me/portfolio")["projects"] for d in p["documents"]}


def test_registration_waits_for_approval(client, as_):
    form = {"name": "Asha K", "email": "Asha@Example.edu", "password": "a-long-password", "rollNumber": "26BCS200", "skills": ["Python"]}
    assert client.post(f"{API}/auth/register", json=form).status_code == 202
    assert client.post(f"{API}/auth/register", json=form).status_code == 409
    assert client.post(f"{API}/auth/register", json={**form, "email": "b@example.edu", "role": "admin"}).status_code == 422
    creds = {"email": "asha@example.edu", "password": "a-long-password"}
    r = client.post(f"{API}/auth/login", json=creds)
    assert r.status_code == 403 and "waiting for approval" in r.json()["detail"]
    assert client.post(f"{API}/auth/login", json={**creds, "password": "wrong"}).status_code == 401  # says nothing without the password
    admin = as_("admin")
    person = next(p for p in admin("GET", "/people") if p["email"] == "asha@example.edu")
    assert person["status"] == "pending"
    admin("POST", f"/people/{person['id']}/status", {"status": "active"})
    assert client.post(f"{API}/auth/login", json=creds).status_code == 200
    admin("POST", f"/people/{person['id']}/status", {"status": "deactivated"})
    assert client.post(f"{API}/auth/login", json=creds).status_code == 401


def test_only_admins_manage_accounts(client, as_):
    admin = as_("admin")
    body = {"name": "Second Admin", "email": "a2@example.edu", "role": "admin"}
    for who in ("mentor1", "lead1", "student.c"):
        as_(who)("POST", "/people", body, expect=403)
    made = admin("POST", "/people", body)
    assert client.post(f"{API}/auth/login", json={"email": "a2@example.edu", "password": made["temporaryPassword"], "portal": "admin"}).status_code == 200
    me = admin("GET", "/me")["id"]
    admin("POST", f"/people/{me}/status", {"status": "deactivated"}, expect=409)
    as_("mentor1")("GET", "/audit-logs", expect=403)
    assert any("Second Admin" in x["text"] for x in admin("GET", "/audit-logs?q=second")["items"])
    kinds = {p["name"]: p["designation"] for p in admin("GET", "/people")}
    assert [kinds[n] for n in ("Mentor 1", "Student Mentor", "Team Lead One", "Student C")] == ["staff_mentor", "student_mentor", "team_lead", "student"]


def test_csv_import_reports_each_row(client, as_):
    rows = [{"name": "Row One", "email": "row1@example.edu", "rollNumber": "1", "skills": "Python; SQL"}, {"name": "", "email": "x@example.edu"}, {"name": "Bad", "email": "nope"}, {"name": "Twice", "email": "ROW1@example.edu"}]
    out = as_("admin")("POST", "/people/import", {"rows": rows})
    assert [r["created"] for r in out] == [True, False, False, False]
    assert client.post(f"{API}/auth/login", json={"email": "row1@example.edu", "password": out[0]["temporaryPassword"]}).status_code == 200
    person = next(p for p in as_("admin")("GET", "/people") if p["email"] == "row1@example.edu")
    assert person["skills"] == ["Python", "SQL"]
    as_("lead1")("POST", "/people/import", {"rows": rows}, expect=403)


def test_project_from_creation_to_archive(as_):
    admin, leader = as_("admin"), as_("student.c")
    body = {"title": "Solar Roof Study", "startDate": day(0), "endDate": day(60), "objectives": ["Measure the roofs"]}
    leader("POST", "/projects", body, expect=403)
    admin("POST", "/projects", {**body, "endDate": day(-1)}, expect=422)
    p = admin("POST", "/projects", body)
    path = f"/projects/{p['id']}"
    assert p["id"] == "solar-roof-study" and p["stageName"] == "Created"
    ids = {x["name"]: x["id"] for x in admin("GET", "/people")}
    for name, role in (("Student C", "lead"), ("Mentor 2", "mentor"), ("Student G", "member")):
        p = admin("POST", f"{path}/members", {"userId": ids[name], "teamRole": role})
    assert p["stageName"] == "Team assigned"
    assert leader("POST", f"{path}/milestones", {"title": "Roof list", "dueDate": day(10)})["stageName"] == "Planned"
    leader("DELETE", f"{path}/members/{ids['Mentor 2']}", expect=403)
    leader("PATCH", path, {"title": "Renamed"}, expect=403)
    leader("PATCH", path, {"repoUrl": "https://github.com/example/solar"})
    stone = leader("GET", path)["milestoneList"][0]["id"]
    task = leader("POST", "/tasks", {"projectId": p["id"], "title": "List the roofs", "dueDate": day(3), "milestoneId": stone, "studentIds": [ids["Student G"]]})[0]
    assert leader("GET", path)["stageName"] == "Tasks allocated"
    admin("DELETE", f"{path}/members/{ids['Student G']}", expect=409)
    admin("POST", f"{path}/complete", {"finalEvaluation": "All done and measured."}, expect=409)
    # With the lead gone, new work goes straight to the mentor.
    admin("DELETE", f"{path}/members/{ids['Student C']}")
    student = as_("student.g")
    student("PATCH", f"/student/tasks/{task['id']}/status", {"status": "in_progress"})
    student("POST", f"/student/tasks/{task['id']}/submissions", {"note": "Listed 12 roofs", "evidenceLinks": []})
    as_("mentor2")("POST", f"/tasks/{task['id']}/review", {"decision": "approved", "scores": SCORES})
    p = admin("GET", path)
    assert p["progress"] == 100 and p["milestonesReached"] == 1 and p["stageName"] == "Approval"
    assert admin("POST", f"{path}/complete", {"finalEvaluation": "All done and measured."})["health"] == "completed"
    assert admin("POST", f"{path}/archive", {"archived": True})["stageName"] == "Archival"
    admin("POST", f"{path}/milestones", {"title": "Too late", "dueDate": day(1)}, expect=409)
    assert admin("POST", f"{path}/archive", {"archived": False})["status"] == "Completed"


def test_removing_the_leader_does_not_strand_waiting_work(as_):
    admin = as_("admin")
    lead = next(p["id"] for p in admin("GET", f"/projects/{DASH}")["team"] if p["teamRole"] == "lead")
    assert any(q["stage"] == "leader" and q["projectTitle"].startswith("Sustain") for q in admin("GET", "/reviews/queue"))
    admin("DELETE", f"/projects/{DASH}/members/{lead}")
    assert not any(q["stage"] == "leader" and q["projectTitle"].startswith("Sustain") for q in admin("GET", "/reviews/queue"))


def test_weekly_plan_updates_and_feedback(as_):
    leader, student = as_("lead2"), as_("student.g")
    monday = date.today() - timedelta(days=date.today().weekday())
    leader("PUT", f"/projects/{DAIRY}/weeks", {"weekStart": date.today().isoformat(), "objectives": [" ", ""]}, expect=422)
    leader("PUT", f"/projects/{DAIRY}/weeks", {"weekStart": date.today().isoformat(), "objectives": ["Finish the review"]})
    body = {"projectId": DAIRY, "weekStart": monday.isoformat(), "workCompleted": "Reviewed 80 labels", "nextWeekPlan": "Review the rest", "hours": 5}
    assert "Student G" in {x["name"] for x in leader("GET", f"/projects/{DAIRY}/weeks/{monday}")["missing"]}
    student("POST", "/student/progress/weekly", {**body, "projectId": ELE}, expect=404)
    student("POST", "/student/progress/weekly", body)
    student("POST", "/student/progress/weekly", body, expect=409)
    week = leader("GET", f"/projects/{DAIRY}/weeks/{monday}")
    assert week["plan"]["objectives"] == ["Finish the review"] and "Student G" not in {x["name"] for x in week["missing"]}
    entry = next(u for u in week["updates"] if u["student"]["name"] == "Student G")
    leader("POST", f"/weekly-updates/{entry['id']}/feedback", {"text": "Nice pace"})
    as_("lead1")("POST", f"/weekly-updates/{entry['id']}/feedback", {"text": "Not my team"}, expect=404)
    assert student("GET", "/student/progress/weekly")[0]["feedback"][0]["text"] == "Nice pace"


def test_one_update_per_project_per_week(as_):
    student = as_("student.d")  # in two projects
    body = {"weekStart": day(0), "workCompleted": "Worked on it", "nextWeekPlan": "More of it", "hours": 3}
    student("POST", "/student/progress/weekly", {**body, "projectId": ELE})
    student("POST", "/student/progress/weekly", {**body, "projectId": DAIRY})
    student("POST", "/student/progress/weekly", {**body, "projectId": DAIRY}, expect=409)


def test_blockers_and_meetings(as_):
    student, leader, mentor = as_("student.c"), as_("lead1"), as_("mentor2")
    i = student("POST", "/issues", {"projectId": DASH, "title": "Server is down", "severity": "high"})
    student("PATCH", f"/issues/{i['id']}", {"action": "escalate"}, expect=403)
    assert leader("PATCH", f"/issues/{i['id']}", {"action": "escalate"})["status"] == "escalated"
    assert any(n["type"] == "blocker" for n in as_("admin")("GET", "/notifications"))
    leader("PATCH", f"/issues/{i['id']}", {"action": "resolve"}, expect=422)
    assert leader("PATCH", f"/issues/{i['id']}", {"action": "resolve", "resolution": "Restarted it"})["status"] == "resolved"
    as_("student.f")("PATCH", f"/issues/{i['id']}", {"action": "reopen"}, expect=404)

    team = {p["name"]: p["id"] for p in leader("GET", f"/projects/{DASH}")["team"]}
    body = {"projectId": DASH, "title": "Sprint review", "startsAt": "2026-12-01T15:30:00+05:30", "minutes": "Agreed the plan", "actionItems": [{"text": "Send the plan", "ownerId": team["Student C"]}]}
    student("POST", "/meetings", body, expect=403)
    leader("POST", "/meetings", {**body, "kind": "mentoring"}, expect=403)
    mentor("POST", "/meetings", {**body, "kind": "mentoring"})
    x = leader("POST", "/meetings", body)
    assert x["startsAt"] == "2026-12-01T10:00:00Z"
    item = x["actionItems"][0]
    as_("student.f")("PATCH", f"/action-items/{item['id']}", {"done": True}, expect=403)
    assert student("PATCH", f"/action-items/{item['id']}", {"done": True})["actionItems"][0]["done"] is True
    mentor("PUT", f"/meetings/{x['id']}", body, expect=403)
    kept = leader("PUT", f"/meetings/{x['id']}", {**body, "actionItems": [{**{k: item[k] for k in ("id", "text", "ownerId")}, "done": True}, {"text": "Second item"}]})
    assert len(kept["actionItems"]) == 2 and item["id"] in {a["id"] for a in kept["actionItems"]}
    leader("DELETE", f"/meetings/{x['id']}")


def test_dashboards_analytics_calendar_and_search(as_):
    for who in ("admin", "lead1", "lead2", "mentor1", "mentor2", "avp"):
        o = as_(who)("GET", "/overview")
        assert len(o["trend"]) == 8 and o["counts"]["projects"] == len(o["projects"])
        for days in (0, 7, 30):
            a = as_(who)("GET", f"/analytics?days={days}")
            for row in [a["summary"], *a["projects"], *a["students"]]:
                for k in ("completion", "onTime", "reporting", "revisions"):
                    assert row[k] is None or 0 <= row[k] <= 100, (who, days, k, row)
        assert as_(who)("GET", f"/calendar?start={day(-30)}&end={day(30)}")
    counts = as_("admin")("GET", "/overview")["counts"]
    assert (counts["teamLeads"], counts["studentMentors"], counts["staffMentors"]) == (4, 1, 3)  # the student mentor leads a team too
    assert {x["name"] for x in as_("admin")("GET", "/analytics")["mentors"]} >= {"Mentor 1", "Student Mentor"}
    assert as_("admin")("GET", "/overview")["counts"]["students"] == 11
    student = as_("student.c")
    assert {x["type"] for x in student("GET", f"/calendar?start={day(-30)}&end={day(30)}")} >= {"task", "milestone", "meeting"}
    assert not [x for x in student("GET", "/search?q=student") if x["type"] == "person"]
    assert not [x for x in as_("lead1")("GET", "/search?q=duplicate")]  # a task in another leader's project
    assert [x["type"] for x in as_("lead2")("GET", "/search?q=duplicate")] == ["task"]
    detail = as_("student.mentor")("GET", f"/people/{next(p['id'] for p in as_('admin')('GET', '/people') if p['name'] == 'Student D')}")
    assert {p["id"] for p in detail["byProject"]} == {ELE}  # not the DairyCV work, which is another team's


def test_reminders_are_sent_once(as_):
    student = as_("student.e")  # has an overdue task
    first = student("GET", "/notifications")
    assert sum(n["type"] == "task_overdue" for n in first) == 1
    assert len(student("GET", "/notifications")) == len(first)
    assert student("GET", "/notifications/unread")["count"] == sum(not n["read"] for n in first)


def test_profile_photo(client, as_):
    student = as_("student.c")
    png = client.post(f"{API}/student/files", headers=student.headers, files={"file": ("me.png", b"\x89PNG\r\n\x1a\n" + b"0" * 20)}).json()
    txt = client.post(f"{API}/student/files", headers=student.headers, files={"file": ("a.txt", b"hello")}).json()
    student("PUT", "/me/photo", {"fileId": txt["id"]}, expect=422)
    as_("student.f")("PUT", "/me/photo", {"fileId": png["id"]}, expect=404)
    student("PUT", "/me/photo", {"fileId": png["id"]})
    pid = student("GET", "/student/profile")["id"]
    assert client.get(f"{API}/people/{pid}/photo", headers=as_("lead1").headers).headers["content-type"] == "image/png"
    assert client.get(f"{API}/people/{pid}/photo", headers=as_("lead2").headers).status_code == 404
