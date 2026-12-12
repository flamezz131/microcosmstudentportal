"""
More demo data on top of seed.py: team leads, a student mentor, more students, and a few weeks of work
in every stage, so each portal has something to show. Every name and record is made up.
"""

from datetime import date, datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models import (
    ActionItem, AuditLog, Deliverable, Document, DocumentReview, DocumentVersion, Issue, Meeting, Milestone, Notification, ProgressEntry,
    Project, ProjectMember, ProjectReport, Review, StudentProfile, Task, TaskSubmission, User, WeeklyFeedback, WeeklyPlan, new_id,
)  # fmt: skip
from app.modules.tracker import access
from app.modules.tracker.workflow import CRITERIA

DASH, ELE, DAIRY, HUM, WATER = "sustainability-intelligence-dashboard", "elephant-mitigation", "dairycv", "humanoid-ai-farmer-assistant", "campus-water-audit"


def _d(days: int) -> date:
    return date.today() + timedelta(days=days)


def _ago(days: float) -> datetime:
    return datetime.now(timezone.utc) - timedelta(days=days)


def _monday(weeks_ago: int = 0) -> date:
    return date.today() - timedelta(days=date.today().weekday() + 7 * weeks_ago)


def _scores(*values: int) -> dict[str, int]:
    return dict(zip(CRITERIA, values, strict=True))


def seed_tracker(db: Session, password: str) -> None:
    pw = hash_password(password)
    by_email = {u.email: u for u in db.scalars(select(User))}
    demo, stu_b = by_email["demo.student@example.edu"], by_email["student.b@example.edu"]
    m1, m2, avp, admin = (by_email[f"{x}@example.edu"] for x in ("mentor1", "mentor2", "avp", "admin"))

    def user(key: str, name: str, role: str, status: str = "active", **profile) -> User:
        u = User(email=f"{key}@example.edu", password_hash=pw, role=role, full_name=name, status=status, is_active=status == "active")
        db.add(u)
        db.flush()
        db.add(StudentProfile(user_id=u.id, **profile))
        return u

    cse, it, ece, ads = "Computer Science and Engineering", "Information Technology", "Electronics and Communication", "AI and Data Science"
    lead1 = user("lead1", "Team Lead One", "student", roll_number="24BCS011", department=cse, year="3rd year", skills=["React", "Project planning"])
    lead2 = user("lead2", "Team Lead Two", "student", roll_number="24BIT020", department=it, year="3rd year", skills=["Data quality", "Python"])
    # A student who works in two projects, leads one and mentors another.
    both = user("student.mentor", "Student Mentor", "student", roll_number="23BAD002", department=ads, year="4th year", skills=["Computer vision", "PyTorch", "Mentoring"])
    extra = [
        user("student.c", "Student C", "student", roll_number="25BIT014", department=it, year="2nd year", skills=["React", "TypeScript", "UI design"]),
        user("student.d", "Student D", "student", roll_number="24BAD007", department=ads, year="3rd year", skills=["Python", "Computer vision", "PyTorch"]),
        user("student.e", "Student E", "student", roll_number="24BEC031", department=ece, year="3rd year", skills=["IoT sensors", "Embedded C", "Field surveys"]),
        user("student.f", "Student F", "student", roll_number="25BCS042", department=cse, year="2nd year", skills=["FastAPI", "PostgreSQL", "Python"]),
        user("student.g", "Student G", "student", roll_number="25BAD019", department=ads, year="2nd year", skills=["Data analysis", "Report writing"]),
        user("student.h", "Student H", "student", roll_number="23BCS055", department=cse, year="4th year", skills=["Docker", "FastAPI", "React"]),
    ]
    c, d, e, f, g, h = extra
    user("student.new1", "New Student One", "student", "pending", roll_number="26BCS101", department=cse, year="1st year", skills=["Python"])
    user("student.new2", "New Student Two", "student", "pending", roll_number="26BIT044", department=it, year="1st year", skills=["HTML", "CSS"])
    db.get(StudentProfile, stu_b.id).skills = ["Python", "Model training"]

    db.add(Project(id=WATER, title="Campus Water Audit", summary="Measured where the campus loses water.", description="A finished survey of water use in eight campus buildings, with a list of leaks and fixes.",
                   status="Completed", start_date=_d(-150), end_date=_d(-35), completed_at=_ago(34), objectives=["Read every meter for eight weeks", "List leaks by size"],
                   final_evaluation="All objectives met. The leak list was handed to the campus maintenance team."))  # fmt: skip
    db.flush()
    for pid, start, end, repo in [(DASH, -60, 45, "https://github.com/fastapi/fastapi"), (ELE, -45, 75, ""), (DAIRY, -50, 30, ""), (HUM, 10, 120, "")]:
        p = db.get(Project, pid)
        p.start_date, p.end_date, p.repo_url = _d(start), _d(end), repo

    for row in db.scalars(select(ProjectMember)):
        row.joined_at = _ago(36)
    for pid, u, role, joined in [
        (DASH, lead1, "lead:Team lead", 58), (DASH, both, "Data review", 30), (DAIRY, both, "Model advice", 30), (HUM, both, "mentor:Student mentor", 5), (HUM, h, "lead:Team lead", 5), (DASH, c, "Frontend developer", 40), (DASH, f, "Backend developer", 40), (ELE, both, "lead:Team lead", 44), (ELE, d, "Model training", 40),
        (ELE, e, "Camera traps", 33), (DAIRY, lead2, "lead:Team lead", 48), (DAIRY, d, "Model training", 36), (DAIRY, g, "Data quality", 30), 
        (WATER, lead2, "lead:Team lead", 148), (WATER, m2, "mentor:Mentor", 148), (WATER, e, "Sensors", 148), (WATER, h, "Data pipeline", 148),
    ]:  # fmt: skip
        team_role, _, label = role.rpartition(":")
        db.add(ProjectMember(project_id=pid, user_id=u.id, team_role=team_role or "member", member_role=label, joined_at=_ago(joined)))
    db.flush()
    for pid in (DASH, ELE, DAIRY, HUM, WATER):
        access.sync_mentor_assignments(db, pid)

    ms = {x.title: x for x in db.scalars(select(Milestone))}
    water_ms = Milestone(project_id=WATER, title="Survey report", due_date=_d(-40))
    db.add(water_ms)
    db.flush()

    # ----- tasks: (project, milestone, student, title, status, due, progress, created days ago, approved days ago)
    def task(pid: str, stone: Milestone | None, who: User, title: str, status: str, due: int, progress: int = 0, made: int = 20, approved: int | None = None, by: User | None = None, group: str | None = None, priority: str = "medium", scores: dict | None = None, revised: bool = False) -> Task:
        by = by or (both if pid == ELE else lead1)
        t = Task(project_id=pid, milestone_id=stone.id if stone else None, student_id=who.id, assigned_by=by.id, title=title, status=status, due_date=_d(due), progress=progress, priority=priority,
                 created_at=_ago(made), approved_at=_ago(approved) if approved is not None else None, group_id=group)  # fmt: skip
        db.add(t)
        db.flush()
        if status in ("submitted", "approved"):
            sent = (approved + 1) if approved is not None else 1
            if revised:
                db.add(TaskSubmission(task_id=t.id, student_id=who.id, version=1, note="First version for review.", evidence_links=["https://example.com/work"], submitted_at=_ago(sent + 3)))
                db.add(Review(task_id=t.id, mentor_id=by.id, stage="leader", decision="needs_changes", text="Please add how you checked the result.", created_at=_ago(sent + 2)))
            db.add(TaskSubmission(task_id=t.id, student_id=who.id, version=2 if revised else 1, note="Finished and checked. Notes are in the link.", evidence_links=["https://example.com/work"], submitted_at=_ago(sent)))
        if approved is not None:
            db.add(Review(task_id=t.id, mentor_id=by.id, stage="leader", decision="approved", text="Checked against the brief.", created_at=_ago(approved + 0.5)))
            mentor = next(u for u in access.members(db, pid, "mentor") if u.role == "mentor")
            db.add(Review(task_id=t.id, mentor_id=mentor.id, stage="mentor", decision="approved", text="Good work, approved.", scores=scores or _scores(4, 4, 3, 4), created_at=_ago(approved)))
        return t

    dash1, dash2 = ms["Energy chart ready for testing"], ms["Dashboard user test"]
    ele1, ele2 = ms["Annotation guide agreed"], ms["Pilot annotation batch"]
    dairy1, dairy2 = ms["First 500 images labelled"], ms["Baseline model review"]
    task(DASH, dash1, c, "Build the energy chart component", "approved", -12, 100, 34, 13, scores=_scores(5, 4, 4, 4))
    task(DASH, dash1, f, "Design the readings table", "approved", -20, 100, 38, 21, scores=_scores(4, 5, 4, 4))
    task(DASH, dash1, f, "Write the meter import script", "submitted", -1, 100, 18).review_stage = "mentor"
    task(DASH, dash1, c, "Add the water usage chart", "submitted", 2, 100, 12, revised=True).review_stage = "leader"
    task(DASH, dash2, f, "Add the monthly export endpoint", "in_progress", 6, 35, 8, priority="high")
    shared = new_id()
    for who in (c, f):
        task(DASH, dash2, who, "Prepare the user test build", "assigned", 13, 0, 4, group=shared)
    task(DASH, None, c, "Fix chart labels on small screens", "approved", -5, 100, 15, 4, scores=_scores(4, 4, 4, 3), revised=True)
    task(ELE, ele1, d, "Set up the annotation tool", "approved", -18, 100, 38, 19, scores=_scores(4, 4, 4, 5))
    task(ELE, ele1, e, "Check camera batteries and cards", "approved", -9, 100, 30, 7, scores=_scores(3, 4, 3, 4))
    task(ELE, ele2, d, "Train the first detector on 200 images", "in_progress", 8, 50, 10, priority="high")
    task(ELE, ele2, e, "Collect cards from the north trail cameras", "in_progress", -3, 60, 14, priority="high")
    task(DAIRY, dairy1, g, "Review labels from farm A", "approved", -6, 100, 24, 6, by=lead2, scores=_scores(4, 3, 4, 3))
    task(DAIRY, dairy1, g, "Remove duplicate images", "submitted", 1, 100, 10, by=lead2).review_stage = "leader"
    task(DAIRY, dairy1, d, "Write the dataset split script", "in_progress", -4, 70, 16, by=lead2)
    task(DAIRY, dairy2, d, "Train the baseline model", "assigned", 18, 0, 5, by=lead2, priority="high")
    task(WATER, water_ms, e, "Install loggers on eight meters", "approved", -110, 100, 145, 112, by=lead2, scores=_scores(5, 5, 4, 5))
    task(WATER, water_ms, h, "Build the weekly usage report", "approved", -60, 100, 120, 61, by=lead2, scores=_scores(5, 4, 5, 5))
    for t in db.scalars(select(Task).where(Task.student_id == demo.id, Task.status == "submitted")):
        t.review_stage = "leader"

    # ----- deliverables and documents
    def deliverable(pid: str, title: str, due: int, approved: int | None = None) -> Deliverable:
        row = Deliverable(project_id=pid, title=title, due_date=_d(due), approved_at=_ago(approved) if approved is not None else None)
        db.add(row)
        db.flush()
        return row

    def document(pid: str, who: User, title: str, kind: str, status: str, made: float, output: Deliverable | None = None, versions: int = 1, period: int | None = None) -> Document:
        row = Document(project_id=pid, student_id=who.id, title=title, kind=kind, status=status, deliverable_id=output.id if output else None, created_at=_ago(made), updated_at=_ago(max(0.1, made - versions)),
                       period_start=_monday(period) if period else None, period_end=_monday(period) + timedelta(days=6) if period else None)  # fmt: skip
        db.add(row)
        db.flush()
        for v in range(1, versions + 1):
            db.add(DocumentVersion(document_id=row.id, version=v, note="First version." if v == 1 else "Updated after the review.", links=[f"https://example.com/{pid}/report-v{v}"], submitted_at=_ago(max(0.2, made - (v - 1) * 2))))
        return row

    def review(doc: Document, who: User, version: int, decision: str, text: str, days: float, scores: dict | None = None) -> None:
        db.add(DocumentReview(document_id=doc.id, version=version, reviewer_id=who.id, stage="mentor" if who.role == "mentor" else "leader", decision=decision, text=text, scores=scores or {}, created_at=_ago(days)))

    plan = deliverable(DASH, "Project plan and data sources", -30, 28)
    deliverable(DASH, "Tested dashboard release", 35)
    deliverable(ELE, "Labelled pilot dataset", 14)
    guide = deliverable(ELE, "Annotation guide", -4)
    deliverable(DAIRY, "Dataset quality report", 9)
    audit = deliverable(WATER, "Water audit report", -42, 40)
    x = document(DASH, f, "Project plan and data sources", "deliverable", "approved", 31, plan)
    review(x, lead1, 1, "approved", "Complete.", 29)
    review(x, m2, 1, "approved", "Clear plan and honest about missing data.", 28, _scores(4, 5, 4, 4))
    x = document(WATER, h, "Water audit report", "deliverable", "approved", 44, audit)
    review(x, lead2, 1, "approved", "Figures match the loggers.", 42)
    review(x, m2, 1, "approved", "Excellent report.", 40, _scores(5, 5, 5, 4))
    x = document(ELE, d, "Annotation guide", "deliverable", "mentor_review", 5, guide, versions=2)
    review(x, both, 1, "needs_changes", "Add examples for partly hidden animals.", 4)
    review(x, both, 2, "approved", "Examples added. Ready for the mentor.", 1)
    x = document(DASH, demo, "Energy chart test report", "report", "needs_changes", 4, period=1)
    review(x, lead1, 1, "needs_changes", "Add a screenshot for every failed case and the steps to repeat it.", 2)
    document(DAIRY, demo, "Labelling report, farm A", "weekly_report", "leader_review", 1, period=1)

    # ----- weekly plans, updates and feedback
    for pid, who, weeks in [(DASH, lead1, 4), (ELE, both, 3), (DAIRY, lead2, 3)]:
        goals = {DASH: ["Finish testing the energy chart", "Start the monthly export"], ELE: ["Label the next 100 camera-trap images", "Collect the north trail cards"], DAIRY: ["Finish the label review", "Agree the dataset split"]}[pid]
        for n in range(0 if pid == DASH else 1, weeks):
            db.add(WeeklyPlan(project_id=pid, week_start=_monday(n), objectives=goals, expected_outcome="Everything needed for the next milestone is ready to review.", updated_by=who.id, updated_at=_ago(7 * n)))
    for row in db.scalars(select(ProgressEntry).where(ProgressEntry.student_id == demo.id)):
        row.project_id = DASH if "ashboard" in row.project_contributions else ELE if "lephant" in row.project_contributions else DAIRY
        if row.week_start == _monday(1):
            db.add(WeeklyFeedback(entry_id=row.id, author_id=lead2.id, text="Good progress. Note which farm the dark photos came from.", created_at=_ago(3)))
    for pid, who, weeks, hours in [(DASH, c, (1, 2, 3, 4), 6), (DASH, f, (1, 3, 4), 7), (ELE, d, (1, 2, 3, 4), 8), (ELE, e, (2, 4), 5), (DAIRY, g, (1, 2, 3), 4), (ELE, stu_b, (2, 3), 4), (WATER, e, range(6, 21), 4), (WATER, h, range(5, 21), 5)]:
        for n in weeks:
            db.add(ProgressEntry(student_id=who.id, project_id=pid, week_start=_monday(n), work_completed="Finished the planned work for the week and updated the task notes.", tasks_pending="The next task on the board.",
                                 challenges="Waiting for access to the shared data." if who is e else "", next_week_plan="Continue with the next milestone task.", hours=hours, submitted_at=datetime.combine(_monday(n) + timedelta(days=4), datetime.min.time(), timezone.utc)))  # fmt: skip

    # ----- blockers, risks and meetings
    blocked = db.scalar(select(Task).where(Task.student_id == demo.id, Task.status == "blocked"))
    db.add_all([
        Issue(project_id=ELE, task_id=blocked.id if blocked else None, reporter_id=demo.id, kind="dependency", title="No access to the shared image folder", description="I can see the folder but cannot open the images.", severity="high", status="escalated", created_at=_ago(1.2)),
        Issue(project_id=ELE, reporter_id=m1.id, kind="risk", title="Few night images in the dataset", description="The detector may fail after sunset. Plan a night collection.", severity="medium", created_at=_ago(6)),
        Issue(project_id=DASH, reporter_id=c.id, kind="blocker", title="Meter data missing for March", description="The export stops on 28 February.", severity="medium", status="resolved", resolution="The facilities team sent the missing file.", created_at=_ago(14), resolved_at=_ago(11)),
    ])  # fmt: skip

    def meeting(pid: str, who: User, title: str, days: int, hour: int, minutes: str = "", kind: str = "meeting", items: list[tuple[str, User, int, bool]] = []) -> None:  # noqa: B006
        at = datetime.combine(_d(days), datetime.min.time()).replace(hour=hour).astimezone(timezone.utc)
        row = Meeting(project_id=pid, kind=kind, title=title, starts_at=at, location="Lab 2" if days % 2 else "Team video call", minutes=minutes, created_by=who.id)
        row.action_items = [ActionItem(text=t, owner_id=o.id, due_date=_d(n), done=x) for t, o, n, x in items]
        db.add(row)

    meeting(DASH, lead1, "Dashboard weekly review", -4, 15, "Reviewed the energy chart bugs. Agreed to test with empty data next.", items=[("Share the list of failed cases", demo, 1, False), ("Book a room for the user test", c, 5, True)])
    meeting(DASH, lead1, "Dashboard weekly review", 3, 15)
    meeting(ELE, m1, "Detector guidance", -6, 11, "Walked through how to split training and test images by camera.", "mentoring", [("Redo the split by camera", d, 2, False)])
    meeting(DAIRY, lead2, "Label quality check", 2, 10)

    # ----- the student mentor's own work, and daily tasks from a staff mentor
    task(DASH, dash2, both, "Review the water readings", "in_progress", 1, 60, 4)
    task(DAIRY, dairy2, both, "Compare two baseline models", "assigned", 9, 0, 3, by=lead2)
    task(ELE, ele2, stu_b, "Sort yesterday's camera images", "assigned", 0, 0, 0, by=m1)

    # ----- weekly project reports from the leads
    for pid, who, n, answer in [(DASH, lead1, 2, "Good week. Keep the bug list short and ranked."), (DASH, lead1, 1, ""), (ELE, both, 1, ""), (DAIRY, lead2, 2, "Please get the split script moving again.")]:
        db.add(ProjectReport(
            project_id=pid, author_id=who.id, week_start=_monday(n), completed="The team finished the planned tasks and reviewed each other's work.", challenges="Two people were waiting for data access." if pid == ELE else "",
            next_plan="Close the open reviews and start the next milestone.", links=[], numbers={"approved": 2, "due": 3, "overdue": 1, "inReview": 1, "updates": 3, "team": 4, "hours": 19, "openIssues": 1, "progress": 24},
            submitted_at=_ago(7 * n - 5), feedback=answer, reviewer_id=(m1 if pid != DASH else m2).id if answer else None, reviewed_at=_ago(7 * n - 6) if answer else None,
        ))  # fmt: skip

    # ----- activity log entries, so the timelines are not empty
    for who, entity, text, pid, days in [
        (admin, "project", "Created the project “Campus Water Audit”", WATER, 150), (admin, "project", "Completed the project “Campus Water Audit”", WATER, 34), (lead1, "project", "Made Student C a member of “Sustainability Intelligence Dashboard”", DASH, 40),
        (lead1, "week", "Planned this week", DASH, 1), (f, "document", "Submitted “Project plan and data sources”, version 1", DASH, 31), (m2, "document", "Approved “Project plan and data sources”", DASH, 28),
        (c, "task", "Submitted “Add the water usage chart”", DASH, 1), (both, "document", "Verified “Annotation guide” and sent it to the mentor", ELE, 1), (both, "issue", "Escalated the dependency “No access to the shared image folder”", ELE, 1),
        (lead2, "task", "Assigned “Train the baseline model” to Student D", DAIRY, 5), (admin, "account", "Created the account of Team Lead Two (student)", None, 48),
    ]:  # fmt: skip
        db.add(AuditLog(actor_id=who.id, action="demo", entity=entity, entity_id="-", detail=text, project_id=pid, created_at=_ago(days)))

    soon = db.scalar(select(Task).where(Task.student_id == demo.id, Task.title == "Label 50 new cattle images"))
    note = db.scalar(select(Notification).where(Notification.user_id == demo.id, Notification.type == "task_due_soon"))
    if soon and note:
        note.dedupe_key = f"soon:{soon.id}:{soon.due_date}"
    db.commit()
