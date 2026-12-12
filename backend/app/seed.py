"""
Demo data for local development and tests. Run:  python -m app.seed
It refuses to run unless DEMO_MODE=true, and it never runs on its own.
Every record is DEMONSTRATION content (same story as the frontend practice service).
"""

import sys
from datetime import date, datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import hash_password
from app.models import (
    Achievement, AuditLog, Event, EventRegistration, MentorAssignment, Milestone, Notification, ProgressEntry,
    Project, ProjectMember, Review, StudentProfile, Task, TaskComment, TaskSubmission, User,
)  # fmt: skip

DEMO_PASSWORD = "demo-password-123"  # demo only; DEMO_MODE must be off in any real deployment


def _d(days: int) -> date:
    return date.today() + timedelta(days=days)


def _ago(hours: float) -> datetime:
    return datetime.now(timezone.utc) - timedelta(hours=hours)


def seed_demo(db: Session) -> dict[str, User]:
    if db.scalar(select(User.id).limit(1)):
        raise RuntimeError("The database already has users. Seeding is only for an empty database.")
    pw = hash_password(DEMO_PASSWORD)

    def user(email: str, name: str, role: str) -> User:
        u = User(email=email, password_hash=pw, role=role, full_name=name)
        db.add(u)
        return u

    stu = user("demo.student@example.edu", "Demo Student", "student")
    other = user("student.b@example.edu", "Student B", "student")
    m1 = user("mentor1@example.edu", "Mentor 1", "mentor")
    m2 = user("mentor2@example.edu", "Mentor 2", "mentor")
    avp = user("avp@example.edu", "AVP", "mentor")
    user("admin@example.edu", "Admin", "admin")
    db.flush()

    db.add(StudentProfile(
        user_id=stu.id, roll_number="25BCS000", department="Computer Science and Engineering", year="2nd year",
        headline="Student · Tech and Research Team",
        bio="Learning to collect, clean and explain real-world data. Interested in computer vision for farms and wildlife.",
        skills=["Data analysis", "Python", "Computer vision", "Field surveys", "Report writing"],
        interests=["Sustainability", "Computer vision", "Open data"],
        github="https://github.com/demo-student", linkedin="https://www.linkedin.com/in/demo-student",
    ))  # fmt: skip
    db.add(StudentProfile(user_id=other.id, roll_number="25BCS001", department="Computer Science and Engineering", year="2nd year"))

    projects = [
        Project(id="sustainability-intelligence-dashboard", title="Sustainability Intelligence Dashboard", summary="One dashboard for campus energy, water and waste data.",
                description="A central dashboard that brings campus sustainability numbers into a single, easy view for students, staff and visitors.",
                status="Active", featured=True, start_date=_d(-60),
                objectives=["Show energy, water and waste data in one place", "Make every chart easy to read and honest about its source", "Test each release with real students before launch"]),
        Project(id="elephant-mitigation", title="Elephant Mitigation and Conflict Prediction", summary="Computer vision to spot elephants early and reduce conflict.",
                description="Research on detecting elephants in camera-trap images so field teams can be warned early, protecting both people and elephants.",
                status="Active", featured=True, start_date=_d(-45),
                objectives=["Build a clean, labelled set of camera-trap images", "Train a first detector and measure it honestly", "Share results with field partners"]),
        Project(id="dairycv", title="DairyCV", summary="Computer vision that helps dairy farmers watch their herd.",
                description="A computer vision tool that recognises individual cattle and flags changes early, so farmers can act sooner.",
                status="Active", featured=True, start_date=_d(-50),
                objectives=["Collect a labelled cattle image set from partner farms", "Review label quality every week", "Hand a clean dataset to the model team"]),
        Project(id="humanoid-ai-farmer-assistant", title="Humanoid AI Assistant for Farmers", summary="A talking assistant that answers farm questions in local language.",
                description="An early-stage project to design a humanoid assistant that gives farmers simple advice by voice.",
                status="Planning", featured=True, start_date=_d(10),
                objectives=["Gather what farmers really need", "Draft the first set of questions and answers"]),
    ]  # fmt: skip
    db.add_all(projects)
    db.flush()

    members = [
        ("sustainability-intelligence-dashboard", stu, "Dashboard testing and data checks"), ("sustainability-intelligence-dashboard", m2, "Mentor"), ("sustainability-intelligence-dashboard", other, "Developer"),
        ("elephant-mitigation", stu, "Image annotation"), ("elephant-mitigation", m1, "Mentor"), ("elephant-mitigation", other, "Model training"),
        ("dairycv", stu, "Data collection and labelling"), ("dairycv", m1, "Mentor"), ("dairycv", other, "Model training"),
        ("humanoid-ai-farmer-assistant", stu, "Observer (not assigned yet)"), ("humanoid-ai-farmer-assistant", avp, "Mentor"),
    ]  # fmt: skip
    for pid, u, role in members:
        db.add(ProjectMember(project_id=pid, user_id=u.id, member_role=role, team_role="mentor" if u.role == "mentor" else "member"))
    for pid, mentor in [("sustainability-intelligence-dashboard", m2), ("elephant-mitigation", m1), ("dairycv", m1), ("humanoid-ai-farmer-assistant", avp)]:
        db.add(MentorAssignment(student_id=stu.id, mentor_id=mentor.id, project_id=pid))

    ms = {
        k: Milestone(project_id=p, title=t, due_date=_d(n))
        for k, p, t, n in [
            ("dash1", "sustainability-intelligence-dashboard", "Energy chart ready for testing", 10),
            ("dash2", "sustainability-intelligence-dashboard", "Dashboard user test", 30),
            ("ele1", "elephant-mitigation", "Annotation guide agreed", -5),
            ("ele2", "elephant-mitigation", "Pilot annotation batch", 14),
            ("dairy1", "dairycv", "First 500 images labelled", 6),
            ("dairy2", "dairycv", "Baseline model review", 25),
            ("hum1", "humanoid-ai-farmer-assistant", "Requirements gathering", 20),
        ]
    }
    db.add_all(ms.values())
    db.flush()

    def task(key: str, project: str, ms_key: str, title: str, desc: str, status: str, due: int, progress: int, by: User, priority: str = "medium", approved_days_ago: int | None = None) -> Task:
        t = Task(project_id=project, milestone_id=ms[ms_key].id, student_id=stu.id, assigned_by=by.id, title=title, description=desc,
                 status=status, priority=priority, due_date=_d(due), progress=progress, created_at=_ago(24 * 14),
                 review_stage="mentor" if status == "submitted" else None,
                 approved_at=_ago(24 * approved_days_ago) if approved_days_ago is not None else None)  # fmt: skip
        db.add(t)
        db.flush()
        return t

    t1 = task("t1", "dairycv", "dairy1", "Label 50 new cattle images", "Use the labelling checklist. Mark each cow's face and body. Save the labels in the shared folder.", "in_progress", 2, 40, m1, "high")
    t2 = task("t2", "dairycv", "dairy1", "Write the image labelling checklist", "A one-page checklist so everyone labels images the same way.", "approved", -4, 100, m1, approved_days_ago=4)
    task("t3", "dairycv", "dairy1", "Check labels from farm B", "Open 30 random images from farm B and check that the labels are right.", "assigned", 4, 0, m1)
    t4 = task("t4", "sustainability-intelligence-dashboard", "dash1", "Test the energy chart with sample data", "Try the chart with normal, empty and very large numbers. Note anything that looks wrong.", "needs_changes", 1, 70, m2, "high")
    t5 = task("t5", "sustainability-intelligence-dashboard", "dash1", "Write the bug list with screenshots", "List every bug found this week with a screenshot.", "submitted", -1, 100, m2)
    task("t6", "sustainability-intelligence-dashboard", "dash2", "Prepare user test questions", "Write 8 short questions to ask students during the dashboard user test.", "assigned", 12, 0, m2, "low")
    t7 = task("t7", "elephant-mitigation", "ele1", "Read the annotation guide", "Read the guide and note any question for your mentor.", "approved", -8, 100, m1, approved_days_ago=8)
    t8 = task("t8", "elephant-mitigation", "ele2", "Annotate 30 camera-trap images", "Draw boxes around every elephant in the first batch.", "blocked", 5, 20, m1, "high")
    task("t9", "elephant-mitigation", "ele2", "Report unclear images to the mentor", "Send a list of images where you are not sure if an elephant is visible.", "assigned", -2, 0, m1, "low")
    task("t10", "dairycv", "dairy2", "Read the baseline model notes", "Read the notes from the model team before the review.", "assigned", 20, 0, m1, "low")
    # Another student's task: the student endpoints must never show it.
    db.add(Task(project_id="dairycv", milestone_id=ms["dairy1"].id, student_id=other.id, assigned_by=m1.id, title="Student B private task", status="assigned", due_date=_d(3)))

    db.add_all([
        TaskComment(task_id=t1.id, author_id=m1.id, text="Start with farm A images, they are the clearest.", created_at=_ago(50)),
        TaskComment(task_id=t8.id, author_id=stu.id, text="Blocked: I cannot open the shared image folder yet.", created_at=_ago(26)),
        TaskSubmission(task_id=t2.id, student_id=stu.id, version=1, note="Checklist added to the shared folder.", evidence_links=["https://example.com/checklist"], submitted_at=_ago(24 * 6)),
        TaskSubmission(task_id=t4.id, student_id=stu.id, version=1, note="Tested with 3 data sets. Two bugs found.", evidence_links=[], submitted_at=_ago(30)),
        TaskSubmission(task_id=t5.id, student_id=stu.id, version=1, note="Bug list with 5 screenshots.", evidence_links=["https://example.com/bug-list"], submitted_at=_ago(10)),
        TaskSubmission(task_id=t7.id, student_id=stu.id, version=1, note="Read it. Two questions sent by message.", evidence_links=[], submitted_at=_ago(24 * 9)),
        Review(task_id=t2.id, mentor_id=m1.id, decision="approved", text="Clear and short. Approved.", created_at=_ago(24 * 4)),
        Review(task_id=t4.id, mentor_id=m2.id, decision="needs_changes", text="Please add a screenshot for each bug and the steps to repeat it.", created_at=_ago(20)),
        Review(task_id=t7.id, mentor_id=m1.id, decision="approved", text="Good questions. Approved.", created_at=_ago(24 * 8)),
    ])  # fmt: skip

    weekly = [
        (1, "Cleaned the cattle image folders and removed blurry photos.", "Label 50 new cattle images.", "Some photos were too dark to label.", "Image labelling, folder organisation", "DairyCV: cleaned 120 images.", "Start labelling the clean images.", 6),
        (2, "Checked the energy chart with sample numbers and noted two bugs.", "Write the bug list.", "The sample data was missing some months.", "Bug reporting, spreadsheet checks", "Dashboard: tested the energy chart.", "Retest after the fix.", 4),
        (3, "Read the annotation guide and asked two questions.", "Annotate the first batch.", "The guide uses words I did not know.", "Reading research guides", "Elephant project: onboarding.", "Get access to the image folder.", 3),
        (4, "Set up the shared folder and read the DairyCV project plan.", "Start cleaning the images.", "None this week.", "Team tools", "DairyCV: setup.", "Start cleaning the images.", 3),
    ]  # fmt: skip
    for n, work, pending, chal, skills, contrib, plan, hrs in weekly:
        d = _d(-7 * n)
        db.add(ProgressEntry(student_id=stu.id, week_start=d - timedelta(days=d.weekday()), work_completed=work, tasks_pending=pending, challenges=chal,
                             skills_learned=skills, project_contributions=contrib, next_week_plan=plan, hours=hrs, submitted_at=_ago(24 * 7 * n - 5)))  # fmt: skip

    ev = lambda eid, title, cat, start, **kw: Event(id=eid, title=title, category=cat, start_date=_d(start), **kw)  # noqa: E731
    events = [
        ev("ev-data-workshop", "Environmental Data Workshop", "Workshop", 9, description="A hands-on session on collecting, cleaning and honestly showing environmental data.", location="Seminar hall, Kumaraguru campus", registration_deadline=_d(6), eligibility="All students, no experience needed"),
        ev("ev-hackathon", "Sustainability Intelligence Hackathon", "Hackathon", 30, end_date=_d(31), description="24 hours to build data-driven ideas for campus energy, water and waste.", location="Kumaraguru Institutions campus", registration_deadline=_d(20), eligibility="Teams of 2 to 4"),
        ev("ev-forum", "Research and Impact Forum", "Conference", 45, description="Student teams present research results and project milestones to mentors and partners.", mode="Hybrid", registration_deadline=_d(35), eligibility="Tech and Research Team members"),
        ev("ev-climate", "Climate Tech Innovation Challenge", "External competition", 60, description="Pitch a practical climate-tech idea. Shortlisted teams get mentoring before the finals.", mode="Online", location="Online, with finals on campus", organizer="External partner", registration_deadline=_d(40), eligibility="Teams of up to 5", link="https://example.com/climate-challenge"),
        ev("ev-dairy-review", "DairyCV Weekly Review", "Meeting or review", 3, description="Weekly check-in with Mentor 1 on labelling progress.", mode="Online", location="Team video call", organizer="Mentor 1", eligibility="DairyCV team"),
        ev("ev-field-opportunity", "Farm Visit: Image Collection Day", "Project opportunity", 14, description="Join the DairyCV team on a partner farm to collect new cattle images.", location="Partner farm near Coimbatore", registration_deadline=_d(10), eligibility="DairyCV team members"),
        ev("ev-orientation", "Tech and Research Team Orientation", "Microcosm event", -40, description="Welcome session for new team members.", location="CV Raman Hall"),
        ev("ev-past-workshop", "Intro to Python for Data", "Workshop", -20, description="A beginner workshop on Python for cleaning data.", location="Computer lab 2"),
    ]  # fmt: skip
    db.add_all(events)
    db.flush()
    db.add_all([
        EventRegistration(event_id="ev-dairy-review", student_id=stu.id, status="registered"),
        EventRegistration(event_id="ev-field-opportunity", student_id=stu.id, status="interested"),
        EventRegistration(event_id="ev-orientation", student_id=stu.id, status="attended"),
        EventRegistration(event_id="ev-past-workshop", student_id=stu.id, status="evidence_submitted", evidence_links=["https://example.com/certificate"]),
    ])  # fmt: skip

    def note(t: str, title: str, body: str, link: str, hours: float, read: bool = False) -> Notification:
        return Notification(user_id=stu.id, type=t, title=title, body=body, link=link, created_at=_ago(hours), read_at=_ago(hours - 1) if read else None)

    db.add_all([
        note("changes_requested", "Changes requested on a task", "Mentor 2 asked for changes on “Test the energy chart with sample data”.", f"/tasks/{t4.id}", 20),
        note("task_due_soon", "Task due soon", "“Label 50 new cattle images” is due in 2 days.", f"/tasks/{t1.id}", 8),
        note("event_deadline", "Registration closes soon", "Registration for the Environmental Data Workshop closes in 6 days.", "/events/ev-data-workshop", 30),
        note("task_approved", "Task approved", "Mentor 1 approved “Write the image labelling checklist”.", f"/tasks/{t2.id}", 24 * 4, True),
        note("milestone_due", "Milestone coming up", "“First 500 images labelled” is due in 6 days.", "/milestones", 24 * 2, True),
        note("achievement_earned", "New badge", "You earned the “First step” badge.", "/achievements", 24 * 6, True),
    ])  # fmt: skip

    db.add_all([
        Achievement(student_id=stu.id, title="Intro to Python for Data", kind="Certificate", awarded_at=_d(-20), description="Finished the beginner Python workshop."),
        Achievement(student_id=stu.id, title="First step", kind="Badge", awarded_at=_d(-27), description="Sent your first weekly progress update."),
        Achievement(student_id=stu.id, title="Clear checklist", kind="Contribution", awarded_at=_d(-4), description="Wrote the image labelling checklist now used by the DairyCV team.", project_id="dairycv"),
        Achievement(student_id=stu.id, title="Welcome to Microcosm", kind="Award", awarded_at=_d(-40), description="Joined the Tech and Research Team."),
    ])  # fmt: skip
    for text, kind, hrs in [("Submitted “Write the bug list with screenshots”", "task", 10), ("Mentor 2 asked for changes on the energy chart test", "feedback", 20), ("Sent the weekly progress update", "progress", 24 * 7 + 5), ("Mentor 1 approved the labelling checklist", "task", 24 * 4)]:
        db.add(AuditLog(actor_id=stu.id, action="demo", entity="seed", entity_id="-", kind=kind, detail=text, created_at=_ago(hrs)))
    db.commit()
    return {"student": stu, "other": other, "mentor1": m1}


def main() -> None:
    if not get_settings().demo_mode:
        if "--if-empty" in sys.argv:
            return
        sys.exit("Refusing to seed: set DEMO_MODE=true (developer machines only).")
    from app.core.database import SessionLocal

    from app.seed_tracker import seed_tracker

    with SessionLocal() as db:
        if "--if-empty" in sys.argv and db.scalar(select(User.id).limit(1)):
            return
        seed_demo(db)
        seed_tracker(db, DEMO_PASSWORD)
    print(f"Demo data created. Password for every account: {DEMO_PASSWORD}")
    print("Student portal: demo.student, lead1 (team lead), student.b to student.h. Mentor portal: mentor1 (staff), student.mentor. Admin portal: admin. All @example.edu")


if __name__ == "__main__":
    main()
