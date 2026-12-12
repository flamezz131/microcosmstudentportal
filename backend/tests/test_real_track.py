"""The real Amplified Track list, the lead and student-mentor roles, admin rights, and events."""

import json

import pytest

from app.core.config import get_settings
from app.load_track import DATA, load_track
from app.seed import DEMO_PASSWORD
from tests.conftest import login
from tests.test_tracker import API, DASH, ELE, SCORES, Api, as_, day  # noqa: F401  (as_ is a fixture)

TRACK = json.loads(DATA.read_text(encoding="utf-8"))
WASTE, FARMER, FIRE = "waste-classification-app", "farmer-ai-bot", "forest-fire-detection"


def test_the_track_file_is_consistent():
    students, mentors = TRACK["students"], {m["name"] for m in TRACK["mentors"]}
    assert len(TRACK["projects"]) == 16 and len(students) == 33 and len(TRACK["studentMentors"]) == 8
    leads = [p["lead"] for p in TRACK["projects"]]
    for p in TRACK["projects"]:
        assert set(p["students"]) <= set(students) and len(set(p["students"])) == len(p["students"]), p["id"]
        assert set(p["mentors"]) <= mentors and p["mentors"], p["id"]
        assert p["lead"] is None or p["lead"] in students
    assert set(TRACK["studentMentors"]) <= set(leads)  # each of the eight leads at least one project
    assert all(roll[2:5] in TRACK["departments"] and roll[:2] in TRACK["years"] for roll in students)


@pytest.fixture()
def track(client):
    """The real list in an empty database."""
    from sqlalchemy import delete

    from app.core.database import Base, get_db
    from app.main import app

    gen = app.dependency_overrides[get_db]()
    db = next(gen)
    for table in reversed(Base.metadata.sorted_tables):
        db.execute(delete(table))
    db.commit()
    made = load_track(db, TRACK, DEMO_PASSWORD)
    assert len(made) == 33 + 8 and load_track(db, TRACK, DEMO_PASSWORD) == []  # running it again adds nothing
    gen.close()

    class Person(Api):
        def __init__(self, local, portal):
            self.client, self.headers = client, login(client, f"{local}@kct.ac.in", portal)

    return Person


def test_real_people_get_the_right_roles(client, track):
    admin = track("harshavarthan.v", "admin")
    people = {p["rollNumber"]: p for p in admin("GET", "/people") if p["rollNumber"]}
    mukesh = people["24BAD075"]
    assert mukesh["designation"] == "student_mentor" and mukesh["department"].startswith("Artificial") and mukesh["year"] == "3rd year"
    assert sorted(x["teamRole"] for x in mukesh["projects"]) == ["lead", "lead", "lead", "member"] and sum(x["isMentor"] for x in mukesh["projects"]) == 3
    assert people["25BEE126"]["designation"] == "team_lead" and people["25BAD077"]["designation"] == "student" and people["24BIT088"]["projects"] == []
    projects = {p["id"]: p for p in admin("GET", "/projects")}
    assert len(projects) == 16 and projects[WASTE]["leads"] == [] and projects["elephant-behavioural-analysis"]["students"] == 12
    assert projects[FARMER]["mentors"] == ["Nethaji Subash M", "Krishna Kumar R"]  # staff first
    titles = [a["title"] for a in admin("GET", "/overview")["attention"]]
    assert any("2 students" in t for t in titles) and any("no team lead" in t for t in titles)
    # A plain lead uses the student portal; a student mentor can use both.
    creds = {"password": DEMO_PASSWORD, "portal": "mentor"}
    assert client.post(f"{API}/auth/login", json={**creds, "email": "25bee126@kct.ac.in"}).status_code == 401
    me = track("24bad075", "mentor")("GET", "/me")
    assert [len(me[k]) for k in ("leads", "mentors", "works")] == [3, 3, 1]
    # The admin also mentors four projects: one account, and each portal gives only its own rights.
    as_mentor = track("harshavarthan.v", "mentor")
    assert len(as_mentor("GET", "/projects")) == 4 and as_mentor("GET", "/me")["role"] == "mentor" and as_mentor("GET", "/me")["designation"] == "staff_mentor"
    as_mentor("GET", "/audit-logs", expect=403)
    as_mentor("GET", f"/projects/{FARMER}", expect=404)
    as_mentor("POST", "/events", {"title": "Not here", "category": "Workshop", "startDate": day(3), "location": "Lab"}, expect=403)
    assert admin("GET", "/me")["role"] == "admin" and next(p for p in admin("GET", "/people") if p["name"] == "Harshavarthan V")["mentoring"]["projects"] == 4
    assert client.post(f"{API}/auth/login", json={**creds, "email": "harshavarthan.v@kct.ac.in", "portal": "student"}).status_code == 401


def test_a_student_mentor_who_leads_can_finish_a_review(client, track):
    krishna, lead_view, member = track("24bcs144", "mentor"), track("24bcs144", "student"), track("24bit134", "student")
    pid = member("GET", "/me")["id"]

    def hand_in(title):
        t = lead_view("POST", "/tasks", {"projectId": FARMER, "title": title, "dueDate": day(2), "studentIds": [pid]})[0]["id"]
        member("PATCH", f"/student/tasks/{t}/status", {"status": "in_progress"})
        member("POST", f"/student/tasks/{t}/submissions", {"note": "Finished it", "evidenceLinks": []})
        return f"/tasks/{t}"

    first = hand_in("Collect questions")
    assert lead_view("GET", first)["reviewAs"] == "lead" and krishna("GET", first)["reviewAs"] == "mentor" and member("GET", first)["reviewAs"] is None
    assert krishna("POST", f"{first}/review", {"decision": "approved", "scores": SCORES})["status"] == "approved"
    second = hand_in("Record answers")  # from the student portal it is only the first check
    assert lead_view("POST", f"{second}/review", {"decision": "approved"})["reviewStage"] == "mentor"
    assert track("nethajisubash.m", "mentor")("GET", second)["reviewAs"] == "mentor"
    # Nobody approves their own work, in either portal.
    mine = krishna("POST", "/tasks", {"projectId": FARMER, "title": "Plan the calls", "dueDate": day(2), "studentIds": [krishna("GET", "/me")["id"]]})[0]["id"]
    krishna("PATCH", f"/student/tasks/{mine}/status", {"status": "in_progress"})
    krishna("POST", f"/student/tasks/{mine}/submissions", {"note": "Plan is ready", "evidenceLinks": []})
    assert krishna("GET", f"/tasks/{mine}")["reviewAs"] is None
    krishna("POST", f"/tasks/{mine}/review", {"decision": "approved", "scores": SCORES}, expect=403)


def test_promotion_gives_and_takes_the_lead_role(track):
    admin, mentor, member = track("harshavarthan.v", "admin"), track("vishnunarayan.mn", "mentor"), track("24bcs312", "student")
    vimala, path = member("GET", "/me"), f"/projects/{WASTE}/members"
    assert vimala["designation"] == "student" and vimala["leads"] == []
    member("GET", "/overview", expect=403)
    member("POST", path, {"userId": vimala["id"], "teamRole": "lead"}, expect=403)  # not by themselves
    mentor("POST", path, {"userId": vimala["id"], "teamRole": "lead"})
    assert member("GET", "/me")["leads"][0]["id"] == WASTE  # the same sign-in, no new login
    member("GET", "/overview?scope=lead")
    assert any("team lead" in n["body"] for n in member("GET", "/notifications"))
    # Promoting someone else turns the old lead back into a member.
    other = next(p for p in mentor("GET", f"/projects/{WASTE}")["team"] if p["name"] == "Karthika Y")
    team = {p["name"]: p["teamRole"] for p in mentor("POST", path, {"userId": other["id"], "teamRole": "lead"})["team"]}
    assert next(m["memberRole"] for m in member("GET", f"/projects/{WASTE}")["team"] if m["name"] == "Karthika Y") == "Team lead"
    assert team["Karthika Y"] == "lead" and team["Vimala V"] == "member" and member("GET", "/me")["leads"] == []
    # A mentor chooses the lead and nothing else; student mentors do not choose leads.
    mentor("POST", path, {"userId": other["id"], "teamRole": "lead", "isMentor": True}, expect=403)
    mentor("POST", path, {"userId": admin("GET", "/me")["id"], "teamRole": "member"}, expect=403)
    mentor("DELETE", f"{path}/{other['id']}", expect=403)
    mentor("POST", f"/projects/{FARMER}/members", {"userId": other["id"], "teamRole": "lead"}, expect=404)
    track("24bcs144", "mentor")("POST", f"/projects/{FARMER}/members", {"userId": other["id"], "teamRole": "lead"}, expect=403)
    admin("POST", path, {"userId": other["id"], "teamRole": "lead", "isMentor": True})
    assert track("25bit040", "mentor")("GET", "/me")["designation"] == "student_mentor"


def test_starting_the_semester(track):
    admin = track("harshavarthan.v", "admin")
    assert {p["status"] for p in admin("GET", "/projects")} == {"Planning"}
    track("harshavarthan.v", "mentor")("POST", "/projects/start", {"startDate": day(0)}, expect=403)
    assert admin("POST", "/projects/start", {"startDate": day(0), "endDate": day(120)}) == {"started": 16}
    assert {(p["status"], p["endDate"]) for p in admin("GET", "/projects")} == {("Active", day(120))}
    admin("POST", "/projects/start", {"startDate": day(0)}, expect=409)


def test_admins_have_no_restrictions_on_student_work(client, as_):  # noqa: F811
    admin, student = as_("admin"), as_("student.c")
    tasks = {t["title"]: t for t in admin("GET", f"/tasks?project_id={DASH}")}
    waiting, done = tasks["Add the water usage chart"], tasks["Build the energy chart component"]
    assert admin("GET", f"/tasks/{waiting['id']}")["reviewAs"] == "mentor"
    assert admin("POST", f"/tasks/{waiting['id']}/review", {"decision": "approved", "text": "Fine"})["status"] == "approved"
    assert admin("PATCH", f"/tasks/{done['id']}", {"title": "Build the chart", "status": "in_progress"})["status"] in ("in_progress", "overdue")
    as_("lead1")("PATCH", f"/tasks/{done['id']}", {"status": "approved"}, expect=403)
    admin("DELETE", f"/tasks/{done['id']}")
    me = student("GET", "/me")["id"]
    admin("POST", "/tasks", {"projectId": DASH, "title": "From the admin", "dueDate": day(1), "studentIds": [me]})
    row = admin("PATCH", f"/people/{me}", {"email": "c.new@example.edu", "github": "https://github.com/student-c", "linkedin": "https://www.linkedin.com/in/student-c", "phone": "+91 98765 43210"})
    assert row["email"] == "c.new@example.edu" and row["github"].endswith("student-c")
    admin("PATCH", f"/people/{me}", {"linkedin": "https://example.com/me"}, expect=422)
    admin("PATCH", f"/people/{me}", {"email": "lead1@example.edu"}, expect=409)
    password = admin("POST", f"/people/{me}/password")["temporaryPassword"]
    assert client.post(f"{API}/auth/login", json={"email": "c.new@example.edu", "password": password}).status_code == 200
    as_("mentor1")("POST", f"/people/{me}/password", expect=403)


def test_only_college_emails_when_a_domain_is_set(client, as_, monkeypatch):  # noqa: F811
    monkeypatch.setattr(get_settings(), "email_domain", "kct.ac.in")
    form = {"name": "Asha K", "email": "asha@gmail.com", "password": "a-long-password", "rollNumber": "25BCS900"}
    r = client.post(f"{API}/auth/register", json=form)
    assert r.status_code == 422 and "@kct.ac.in" in r.json()["detail"]
    assert client.post(f"{API}/auth/register", json={**form, "email": "asha@kct.ac.in.evil.com"}).status_code == 422
    assert client.post(f"{API}/auth/register", json={**form, "email": "asha.25bcs@kct.ac.in"}).status_code == 202
    as_("admin")("POST", "/people", {"name": "Someone", "email": "x@example.edu"}, expect=422)


def test_events_reach_the_chosen_teams(as_):  # noqa: F811
    admin, member, lead, mentor, outside = as_("admin"), as_("student.c"), as_("lead1"), as_("mentor2"), as_("student.g")
    body = {"title": "Smart India Hackathon", "category": "Hackathon", "startDate": day(20), "registrationDeadline": day(1), "location": "Coimbatore", "link": "https://example.com/apply", "projectIds": [DASH]}
    for who in (member, lead, mentor):
        who("POST", "/events", body, expect=403)
    admin("POST", "/events", {**body, "registrationDeadline": day(40)}, expect=422)
    admin("POST", "/events", {**body, "link": "javascript:alert(1)"}, expect=422)
    admin("POST", "/events", {**body, "projectIds": ["nope"]}, expect=422)
    e = admin("POST", "/events", body)

    def sees(who):
        return next((x for x in who("GET", "/events") if x["id"] == e["id"]), None)

    for who in (member, lead, mentor):  # member, team lead and staff mentor of that project
        assert sees(who) and any(n["type"] == "event_new" for n in who("GET", "/notifications"))
    assert sees(outside) is None and not any(n["type"] == "event_new" for n in outside("GET", "/notifications"))
    outside("POST", f"/student/events/{e['id']}/register", {"status": "registered"}, expect=404)
    assert any(x["title"] == e["title"] for x in member("GET", f"/calendar?start={day(0)}&end={day(30)}"))
    assert any(n["title"] == "Last days to apply" for n in member("GET", "/notifications"))
    member("POST", f"/student/events/{e['id']}/register", {"status": "registered"})
    assert sees(member)["myStatus"] == "registered" and sees(member)["responses"] == []
    for who in (lead, mentor, admin):
        assert [(r["name"], r["status"]) for r in sees(who)["responses"]] == [("Student C", "registered")]
    admin("PUT", f"/events/{e['id']}", {**body, "startDate": day(25), "projectIds": []})  # now for everyone
    assert sees(outside) and any(n["title"].startswith("Event changed") for n in member("GET", "/notifications"))
    admin("DELETE", f"/events/{e['id']}")
    assert sees(member) is None and any("cancelled" in n["title"] for n in member("GET", "/notifications"))
