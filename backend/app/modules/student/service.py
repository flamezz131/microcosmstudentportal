"""
Student Portal logic. Every function takes the signed-in student and only ever reads or writes
that student's own records. Another student's task, submission or registration answers 404.
"""

from datetime import date, datetime, timedelta, timezone

from fastapi import HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import (
    Achievement,
    AuditLog,
    Event,
    EventRegistration,
    MentorAssignment,
    Milestone,
    Notification,
    ProgressEntry,
    Project,
    ProjectMember,
    StudentProfile,
    Task,
    TaskComment,
    TaskSubmission,
    User,
    utcnow,
)
from app.modules.student import rules
from app.modules.student import schemas as s
from app.modules.tracker import workflow
from app.modules.tracker.events import is_for
from app.modules.tracker.people import check_links
from app.modules.tracker.reminders import send_reminders
from app.services.activity import log
from app.services.files import check_file_link

LINK_PREFIXES = ("http://", "https://")


def fail(status: int, message: str) -> HTTPException:
    return HTTPException(status_code=status, detail=message)


def today() -> date:
    return date.today()


def week_start(d: date) -> date:
    return d - timedelta(days=d.weekday())


def clean_links(db: Session, user: User, links: list[str]) -> list[str]:
    """Evidence is a web link, or a file the student uploaded themselves (never someone else's)."""
    out = [x.strip() for x in links if x and x.strip()]
    for link in out:
        if len(link) > 500:
            raise fail(422, "A link is too long")
        if link.lower().startswith(LINK_PREFIXES):
            continue
        if check_file_link(db, user, link):
            continue
        raise fail(422, "Evidence must be a link starting with http:// or https://, or a file you uploaded")
    return list(dict.fromkeys(out))[:20]


def average(nums: list[int]) -> int:
    return round(sum(nums) / len(nums)) if nums else 0


def audit(db: Session, user: User, action: str, entity: str, entity_id: str, kind: str, detail: str, project_id: str | None = None) -> None:
    log(db, user, action, entity, entity_id, detail, project_id, kind)


# --------------------------------------------------------------------------- profile


def get_profile_row(db: Session, user: User) -> StudentProfile:
    row = db.get(StudentProfile, user.id)
    if row is None:
        row = StudentProfile(user_id=user.id)
        db.add(row)
        db.flush()
    return row


def profile_data(user: User, p: StudentProfile) -> s.StudentProfileData:
    return s.StudentProfileData(
        id=user.id, name=user.full_name, email=user.email, roll_number=p.roll_number, department=p.department,
        year=p.year, headline=p.headline, bio=p.bio, skills=list(p.skills or []), interests=list(p.interests or []),
        github=p.github, linkedin=p.linkedin, phone=p.phone, photo_id=p.photo_file_id,
    )  # fmt: skip


def get_profile(db: Session, user: User) -> s.StudentProfileData:
    return profile_data(user, get_profile_row(db, user))


def _clean_list(items: list[str]) -> list[str]:
    seen: list[str] = []
    for x in items:
        x = x.strip()
        if x and x not in seen:
            seen.append(x[:60])
    return seen[:20]


def update_profile(db: Session, user: User, upd: s.ProfileUpdate) -> s.StudentProfileData:
    p = get_profile_row(db, user)
    if upd.bio is not None:
        if len(upd.bio) > 500:
            raise fail(422, "Bio must be 500 characters or fewer")
        p.bio = upd.bio.strip()
    if upd.headline is not None:
        p.headline = upd.headline.strip()[:120]
    if upd.skills is not None:
        p.skills = _clean_list(upd.skills)
    if upd.interests is not None:
        p.interests = _clean_list(upd.interests)
    for key, label in (("github", "GitHub"), ("linkedin", "LinkedIn")):
        value = getattr(upd, key)
        if value is not None:
            value = value.strip()
            if value and not value.lower().startswith(LINK_PREFIXES):
                raise fail(422, f"{label} link must start with http:// or https://")
            check_links(value if key == "github" else None, value if key == "linkedin" else None)
            setattr(p, key, value[:300])
    if upd.phone is not None:
        import re

        phone = upd.phone.strip()
        if phone and not re.fullmatch(r"[+\d][\d\s-]{6,16}", phone):
            raise fail(422, "Phone number looks wrong")
        p.phone = phone
    audit(db, user, "update", "profile", user.id, "task", "Updated profile")
    db.commit()
    return profile_data(user, p)


# --------------------------------------------------------------------------- tasks, milestones, projects


def my_tasks(db: Session, user: User) -> list[Task]:
    return list(db.scalars(select(Task).where(Task.student_id == user.id).order_by(Task.due_date, Task.created_at)))


def project_titles(db: Session) -> dict[str, str]:
    return {p.id: p.title for p in db.scalars(select(Project))}


def task_percent(t: Task) -> int:
    return 100 if t.status == "approved" else t.progress


def task_summary(t: Task, titles: dict[str, str], now: date) -> s.TaskSummary:
    return s.TaskSummary(
        id=t.id, project_id=t.project_id, project_title=titles.get(t.project_id, "Project"), milestone_id=t.milestone_id,
        title=t.title, status=rules.effective_status(t.status, t.due_date, now), priority=t.priority,
        due_date=t.due_date, progress=task_percent(t),
    )  # fmt: skip


def get_task_row(db: Session, user: User, task_id: str) -> Task:
    t = db.get(Task, task_id)
    if t is None or t.student_id != user.id:
        raise fail(404, "Task not found")
    return t


def task_detail(db: Session, t: Task) -> s.TaskDetail:
    now = today()
    status = rules.effective_status(t.status, t.due_date, now)
    base = task_summary(t, project_titles(db), now).model_dump()
    return s.TaskDetail(
        **{**base, "status": status},
        description=t.description,
        assigned_by=t.assigner.full_name,
        created_at=t.created_at,
        comments=[
            s.TaskComment(id=c.id, author=c.author.full_name, author_role=c.author.role, text=c.text, created_at=c.created_at)
            for c in t.comments
        ],
        submissions=[s.TaskSubmission(id=x.id, task_id=x.task_id, version=x.version, note=x.note, evidence_links=list(x.evidence_links or []), submitted_at=x.submitted_at) for x in t.submissions],
        reviews=[review_out(r) for r in t.reviews],
        allowed_statuses=rules.allowed_student_statuses(status),
    )  # fmt: skip


def review_out(r) -> s.TaskReview:
    return s.TaskReview(id=r.id, task_id=r.task_id, mentor=r.mentor.full_name, decision=r.decision, stage=r.stage, scores=r.scores or {}, text=r.text, created_at=r.created_at)


def list_tasks(db: Session, user: User) -> list[s.TaskSummary]:
    titles, now = project_titles(db), today()
    return [task_summary(t, titles, now) for t in my_tasks(db, user)]


def get_task(db: Session, user: User, task_id: str) -> s.TaskDetail:
    return task_detail(db, get_task_row(db, user, task_id))


def update_task(db: Session, user: User, task_id: str, change: s.TaskChange) -> s.TaskDetail:
    t = get_task_row(db, user, task_id)
    workflow.check_project_open(db, t.project_id)
    current = rules.effective_status(t.status, t.due_date, today())
    if change.status is not None and change.status != current:
        if change.status == "approved":
            raise fail(403, "Only a mentor can approve a task")
        if change.status not in rules.allowed_student_statuses(current):
            raise fail(409, f"A task that is {current.replace('_', ' ')} cannot be moved to {change.status.replace('_', ' ')}")
        t.status = change.status
        audit(db, user, "status", "task", t.id, "task", f"Changed “{t.title}” to {change.status.replace('_', ' ')}", t.project_id)
    if change.progress is not None:
        if t.status in ("submitted", "approved"):
            raise fail(409, "This task is already submitted")
        t.progress = max(0, min(100, change.progress))
        if t.status == "assigned" and t.progress > 0:
            t.status = "in_progress"
    db.commit()
    return task_detail(db, t)


def add_comment(db: Session, user: User, task_id: str, text: str) -> s.TaskDetail:
    t = get_task_row(db, user, task_id)
    clean = text.strip()
    if not clean:
        raise fail(422, "Write a comment first")
    if len(clean) > 1000:
        raise fail(422, "Comment must be 1000 characters or fewer")
    db.add(TaskComment(task_id=t.id, author_id=user.id, text=clean))
    db.commit()
    db.refresh(t)
    return task_detail(db, t)


def list_submissions(db: Session, user: User, task_id: str) -> list[s.TaskSubmission]:
    t = get_task_row(db, user, task_id)
    return [s.TaskSubmission(id=x.id, task_id=x.task_id, version=x.version, note=x.note, evidence_links=list(x.evidence_links or []), submitted_at=x.submitted_at) for x in t.submissions]


def submit_task(db: Session, user: User, task_id: str, body: s.SubmissionInput) -> s.TaskDetail:
    t = get_task_row(db, user, task_id)
    workflow.check_project_open(db, t.project_id)
    current = rules.effective_status(t.status, t.due_date, today())
    if not rules.can_submit(current):
        messages = {
            "submitted": "This task is already submitted. Wait for the mentor's review.",
            "approved": "This task is already approved.",
            "blocked": "Move the task out of Blocked before submitting.",
        }
        raise fail(409, messages.get(current, "Start the task before submitting it."))
    note = body.note.strip()
    if len(note) < 5:
        raise fail(422, "Write a short note about what you did")
    if len(note) > 4000:
        raise fail(422, "The note is too long")
    links = clean_links(db, user, body.evidence_links)
    db.add(TaskSubmission(task_id=t.id, student_id=user.id, version=len(t.submissions) + 1, note=note, evidence_links=links))
    t.status = "submitted"
    t.progress = 100
    workflow.task_submitted(db, user, t)
    audit(db, user, "submit", "task", t.id, "task", f"Submitted “{t.title}”", t.project_id)
    db.commit()
    db.refresh(t)
    return task_detail(db, t)


def milestone_out(db: Session, user: User, m: Milestone) -> s.Milestone:
    inside = list(db.scalars(select(Task).where(Task.milestone_id == m.id, Task.student_id == user.id)))
    return s.Milestone(
        id=m.id, project_id=m.project_id, title=m.title, due_date=m.due_date, task_ids=[t.id for t in inside],
        progress=average([task_percent(t) for t in inside]),
        reached=bool(inside) and all(t.status == "approved" for t in inside),
    )  # fmt: skip


def my_project_ids(db: Session, user: User) -> list[str]:
    return list(db.scalars(select(ProjectMember.project_id).where(ProjectMember.user_id == user.id, ProjectMember.team_role != "mentor")))


def list_milestones(db: Session, user: User) -> list[s.Milestone]:
    ids = my_project_ids(db, user)
    rows = db.scalars(select(Milestone).where(Milestone.project_id.in_(ids)).order_by(Milestone.due_date))
    return [milestone_out(db, user, m) for m in rows]


def project_summary(db: Session, user: User, p: Project, member: ProjectMember) -> s.ProjectSummary:
    own = list(db.scalars(select(Task).where(Task.project_id == p.id, Task.student_id == user.id)))
    open_ms = [m for m in (milestone_out(db, user, x) for x in db.scalars(select(Milestone).where(Milestone.project_id == p.id))) if not m.reached]
    open_ms.sort(key=lambda m: m.due_date)
    mentors = list(
        db.scalars(
            select(User.full_name)
            .join(MentorAssignment, MentorAssignment.mentor_id == User.id)
            .where(MentorAssignment.student_id == user.id, MentorAssignment.project_id == p.id)
        )
    )
    return s.ProjectSummary(
        id=p.id, title=p.title, summary=p.summary, status=p.status, my_role=member.member_role, mentors=mentors,
        progress=average([task_percent(t) for t in own]), open_tasks=sum(1 for t in own if rules.is_open(t.status)),
        next_milestone=open_ms[0].title if open_ms else None, featured=p.featured,
    )  # fmt: skip


def _memberships(db: Session, user: User) -> list[tuple[Project, ProjectMember]]:
    rows = db.execute(select(Project, ProjectMember).join(ProjectMember, ProjectMember.project_id == Project.id).where(ProjectMember.user_id == user.id, ProjectMember.team_role != "mentor").order_by(Project.title))
    return [(p, m) for p, m in rows]


def list_projects(db: Session, user: User) -> list[s.ProjectSummary]:
    return [project_summary(db, user, p, m) for p, m in _memberships(db, user)]


def get_project(db: Session, user: User, project_id: str) -> s.ProjectDetail:
    member = db.get(ProjectMember, (project_id, user.id))
    p = db.get(Project, project_id)
    if p is None or member is None or member.team_role == "mentor":  # not mapped to this project: same answer as "does not exist"
        raise fail(404, "Project not found")
    titles, now = project_titles(db), today()
    team = db.scalars(select(ProjectMember).where(ProjectMember.project_id == project_id))
    tasks = db.scalars(select(Task).where(Task.project_id == project_id, Task.student_id == user.id).order_by(Task.due_date))
    ms = db.scalars(select(Milestone).where(Milestone.project_id == project_id).order_by(Milestone.due_date))
    base = project_summary(db, user, p, member).model_dump()
    return s.ProjectDetail(
        **base, description=p.description, objectives=list(p.objectives or []), start_date=p.start_date,
        team=[s.TeamMember(name=x.user.full_name, role=x.member_role) for x in team],
        milestones=[milestone_out(db, user, m) for m in ms],
        tasks=[task_summary(t, titles, now) for t in tasks],
    )  # fmt: skip


# --------------------------------------------------------------------------- progress


def weekly_out(w: ProgressEntry) -> s.WeeklyProgress:
    return s.WeeklyProgress(
        project_id=w.project_id, feedback=[s.WeeklyNote(id=f.id, author=f.author.full_name, author_role=f.author.role, text=f.text, created_at=f.created_at) for f in w.feedback],
        id=w.id, week_start=w.week_start, work_completed=w.work_completed, tasks_pending=w.tasks_pending,
        challenges=w.challenges, skills_learned=w.skills_learned, project_contributions=w.project_contributions,
        next_week_plan=w.next_week_plan, evidence_links=list(w.evidence_links or []), hours=w.hours, submitted_at=w.submitted_at,
    )  # fmt: skip


def my_weekly(db: Session, user: User) -> list[ProgressEntry]:
    return list(db.scalars(select(ProgressEntry).where(ProgressEntry.student_id == user.id).order_by(ProgressEntry.week_start.desc())))


def list_weekly(db: Session, user: User) -> list[s.WeeklyProgress]:
    return [weekly_out(w) for w in my_weekly(db, user)]


def submit_weekly(db: Session, user: User, body: s.WeeklyProgressInput) -> s.WeeklyProgress:
    if len(body.work_completed.strip()) < 5:
        raise fail(422, "Tell us what you completed")
    if len(body.next_week_plan.strip()) < 5:
        raise fail(422, "Write your plan for next week")
    start = week_start(body.week_start)
    if start > week_start(today()):
        raise fail(422, "You cannot report a week that has not started")
    if not 0 <= body.hours <= 80:
        raise fail(422, "Hours must be between 0 and 80")
    links = clean_links(db, user, body.evidence_links)
    if body.project_id is not None:
        member = db.get(ProjectMember, (body.project_id, user.id))
        if member is None or member.team_role == "mentor":
            raise fail(404, "Project not found")
        workflow.check_project_open(db, body.project_id)
    # "project_id == None" becomes IS NULL, so a general update is also limited to one per week.
    exists = db.scalar(select(ProgressEntry.id).where(ProgressEntry.student_id == user.id, ProgressEntry.week_start == start, ProgressEntry.project_id == body.project_id))
    if exists:
        raise fail(409, "You already sent an update for that week")
    row = ProgressEntry(
        student_id=user.id, project_id=body.project_id, week_start=start, work_completed=body.work_completed.strip(), tasks_pending=body.tasks_pending.strip(),
        challenges=body.challenges.strip(), skills_learned=body.skills_learned.strip(),
        project_contributions=body.project_contributions.strip(), next_week_plan=body.next_week_plan.strip(),
        evidence_links=links, hours=body.hours,
    )  # fmt: skip
    db.add(row)
    db.flush()  # gives the row its id for the audit log
    audit(db, user, "create", "progress", row.id, "progress", "Sent the weekly progress update", body.project_id)
    db.commit()
    return weekly_out(row)


def _month_key(d: date) -> str:
    return d.strftime("%Y-%m")


def _month_label(key: str) -> str:
    return datetime.strptime(key + "-01", "%Y-%m-%d").strftime("%B %Y")


def monthly(db: Session, user: User) -> list[s.MonthlyProgress]:
    weekly = my_weekly(db, user)
    tasks = my_tasks(db, user)
    ms = [milestone_out(db, user, m) for m in db.scalars(select(Milestone).where(Milestone.project_id.in_(my_project_ids(db, user))))]
    keys = {_month_key(today())} | {_month_key(w.week_start) for w in weekly}
    out: list[s.MonthlyProgress] = []
    for key in sorted(keys, reverse=True):
        weeks = [w for w in weekly if _month_key(w.week_start) == key]
        due = [t for t in tasks if _month_key(t.due_date) == key]
        skills: list[str] = []
        for w in weeks:
            for sk in (x.strip() for x in w.skills_learned.split(",")):
                if sk and sk not in skills:
                    skills.append(sk)
        out.append(
            s.MonthlyProgress(
                month=key, label=_month_label(key), weekly_updates=len(weeks), hours=sum(w.hours for w in weeks),
                tasks_completed=sum(1 for t in tasks if t.approved_at and _month_key(t.approved_at.date()) == key),
                milestones_reached=sum(1 for m in ms if m.reached and _month_key(m.due_date) == key),
                skills_learned=skills, highlights=[w.work_completed for w in weeks],
                plan_progress=round(sum(1 for t in due if t.status == "approved") / len(due) * 100) if due else 0,
            )  # fmt: skip
        )
    return out


def weekly_chart(db: Session, user: User) -> list[s.WeeklyChartPoint]:
    this = week_start(today())
    weekly, tasks = my_weekly(db, user), my_tasks(db, user)
    points = []
    for i in range(6):
        start = this - timedelta(days=7 * (5 - i))
        end = start + timedelta(days=6)
        points.append(
            s.WeeklyChartPoint(
                label=f"{start.day} {start.strftime('%b')}",
                hours=sum(w.hours for w in weekly if w.week_start == start),
                tasks_done=sum(1 for t in tasks if t.approved_at and start <= t.approved_at.date() <= end),
            )
        )
    return points


# --------------------------------------------------------------------------- events


def event_out(e: Event, reg: EventRegistration | None) -> s.StudentEvent:
    return s.StudentEvent(
        id=e.id, title=e.title, category=e.category, description=e.description, start_date=e.start_date, end_date=e.end_date,
        mode=e.mode, location=e.location, organizer=e.organizer, eligibility=e.eligibility,
        registration_deadline=e.registration_deadline, link=e.link, my_status=reg.status if reg else None,
        evidence_links=list(reg.evidence_links or []) if reg else [],
    )  # fmt: skip


def _regs(db: Session, user: User) -> dict[str, EventRegistration]:
    return {r.event_id: r for r in db.scalars(select(EventRegistration).where(EventRegistration.student_id == user.id))}


def list_events(db: Session, user: User) -> list[s.StudentEvent]:
    regs = _regs(db, user)
    return [event_out(e, regs.get(e.id)) for e in db.scalars(select(Event).order_by(Event.start_date)) if is_for(db, user, e)]


def get_event(db: Session, user: User, event_id: str) -> s.StudentEvent:
    e = db.get(Event, event_id)
    if e is None or not is_for(db, user, e):
        raise fail(404, "Event not found")
    return event_out(e, db.get(EventRegistration, (event_id, user.id)))


def respond_to_event(db: Session, user: User, event_id: str, body: s.EventResponse) -> s.StudentEvent:
    e = db.get(Event, event_id)
    if e is None or not is_for(db, user, e):
        raise fail(404, "Event not found")
    reg = db.get(EventRegistration, (event_id, user.id))
    links = clean_links(db, user, body.evidence_links)
    merged = list(dict.fromkeys([*(reg.evidence_links if reg else []), *links])) if body.status == "evidence_submitted" else list(reg.evidence_links if reg else [])
    problem = rules.check_event_response(reg.status if reg else None, body.status, e.start_date, e.registration_deadline, len(merged), today())
    if problem:
        raise fail(409, problem)
    if reg is None:
        reg = EventRegistration(event_id=event_id, student_id=user.id, status=body.status, evidence_links=merged)
        db.add(reg)
    else:
        reg.status, reg.evidence_links, reg.updated_at = body.status, merged, utcnow()
    verb = {"interested": "Showed interest in", "registered": "Registered for", "attended": "Marked as attended:", "evidence_submitted": "Sent evidence for"}[body.status]
    audit(db, user, "event_response", "event", e.id, "event", f"{verb} {e.title}")
    db.commit()
    return event_out(e, reg)


# --------------------------------------------------------------------------- notifications, achievements, reviews


def notification_out(n: Notification) -> s.PortalNotification:
    return s.PortalNotification(id=n.id, type=n.type, title=n.title, body=n.body, link=n.link, read=n.read_at is not None, created_at=n.created_at)


def list_notifications(db: Session, user: User) -> list[s.PortalNotification]:
    send_reminders(db, user)
    rows = db.scalars(select(Notification).where(Notification.user_id == user.id).order_by(Notification.created_at.desc()))
    return [notification_out(n) for n in rows]


def mark_read(db: Session, user: User, notification_id: str) -> s.PortalNotification:
    n = db.get(Notification, notification_id)
    if n is None or n.user_id != user.id:
        raise fail(404, "Notification not found")
    if n.read_at is None:
        n.read_at = utcnow()
        db.commit()
    return notification_out(n)


def mark_all_read(db: Session, user: User) -> None:
    for n in db.scalars(select(Notification).where(Notification.user_id == user.id, Notification.read_at.is_(None))):
        n.read_at = utcnow()
    db.commit()


def list_achievements(db: Session, user: User) -> list[s.StudentAchievement]:
    titles = project_titles(db)
    rows = db.scalars(select(Achievement).where(Achievement.student_id == user.id).order_by(Achievement.awarded_at.desc()))
    return [s.StudentAchievement(id=a.id, title=a.title, kind=a.kind, awarded_at=a.awarded_at, description=a.description, project_title=titles.get(a.project_id) if a.project_id else None) for a in rows]


def my_reviews(db: Session, user: User) -> list[s.TaskReview]:
    out = [review_out(r) for t in my_tasks(db, user) for r in t.reviews]
    return sorted(out, key=lambda r: r.created_at, reverse=True)


# --------------------------------------------------------------------------- dashboard and report


def dashboard(db: Session, user: User) -> s.DashboardData:
    send_reminders(db, user)
    now = today()
    titles = project_titles(db)
    tasks = my_tasks(db, user)
    all_ = [task_summary(t, titles, now) for t in tasks]
    week_end = now + timedelta(days=7)
    due = [t for t in all_ if rules.is_open(t.status) and t.due_date <= week_end and t.status != "blocked"]
    milestones = list_milestones(db, user)
    reached = sum(1 for m in milestones if m.reached)
    in_week = [t for t in all_ if now - timedelta(days=7) <= t.due_date <= week_end]
    week_done = sum(1 for t in in_week if t.status in ("approved", "submitted"))
    projects = [p for p in list_projects(db, user) if p.status == "Active"]
    events = [e for e in list_events(db, user) if e.start_date >= now][:3]
    feedback = my_reviews(db, user)[:3]
    unread = db.scalar(select(func.count()).select_from(Notification).where(Notification.user_id == user.id, Notification.read_at.is_(None))) or 0

    actions: list[s.NextAction] = []
    changes = next((t for t in all_ if t.status == "needs_changes"), None)
    if changes:
        actions.append(s.NextAction(title=f"Fix: {changes.title}", meta="Mentor asked for changes", to=f"/student/tasks/{changes.id}"))
    late = next((t for t in all_ if t.status == "overdue"), None)
    if late:
        actions.append(s.NextAction(title=late.title, meta="Overdue · finish or ask for help", to=f"/student/tasks/{late.id}"))
    soon = sorted((t for t in due if t.status == "in_progress"), key=lambda t: t.due_date)
    if soon:
        actions.append(s.NextAction(title=soon[0].title, meta=f"{soon[0].project_title} · {soon[0].progress}% done", to=f"/student/tasks/{soon[0].id}"))
    if not any(w.week_start == week_start(now) for w in my_weekly(db, user)):
        actions.append(s.NextAction(title="Send this week's progress update", meta="Weekly update · due Friday", to="/student/progress"))
    fresh = next((e for e in events if e.my_status is None and (e.registration_deadline is None or e.registration_deadline >= now)), None)
    if fresh:
        actions.append(s.NextAction(title=f"Look at: {fresh.title}", meta=f"Event · {fresh.category}", to=f"/student/events/{fresh.id}"))

    logs = db.scalars(select(AuditLog).where(AuditLog.actor_id == user.id).order_by(AuditLog.created_at.desc()).limit(6))
    timeline = [s.ActivityItem(id=a.id, text=a.detail, at=a.created_at, kind=a.kind if a.kind in ("task", "progress", "event", "feedback", "achievement") else "task") for a in logs]
    joined = sum(1 for e in list_events(db, user) if e.my_status in ("attended", "evidence_submitted"))

    return s.DashboardData(
        profile=get_profile(db, user),
        tasks_due_this_week=due,
        overdue_count=sum(1 for t in all_ if t.status == "overdue"),
        active_projects=projects,
        monthly_milestones=s.Counter(reached=reached, total=len(milestones), percent=round(reached / len(milestones) * 100) if milestones else 0),
        weekly_tasks=s.Counter(done=week_done, total=len(in_week), percent=round(week_done / len(in_week) * 100) if in_week else 0),
        overall_progress=average([p.progress for p in projects]),
        upcoming_events=events,
        unread_notifications=int(unread),
        recent_feedback=feedback,
        weekly_chart=weekly_chart(db, user),
        timeline=timeline,
        next_actions=actions[:3],
        events_joined=joined,
    )  # fmt: skip


def report(db: Session, user: User) -> s.StudentReport:
    tasks = list_tasks(db, user)
    weekly = list_weekly(db, user)
    oldest = weekly[-1].week_start if weekly else None
    this_month = _month_label(_month_key(today()))
    period = f"{_month_label(_month_key(oldest))} to {this_month}" if oldest else this_month
    projects = list_projects(db, user)
    titles = project_titles(db)
    events = [e for e in list_events(db, user) if e.my_status in ("attended", "evidence_submitted")]
    return s.StudentReport(
        generated_at=datetime.now(timezone.utc),
        period_label=period,
        student=get_profile(db, user),
        task_stats=s.TaskStats(
            total=len(tasks), approved=sum(t.status == "approved" for t in tasks), submitted=sum(t.status == "submitted" for t in tasks),
            in_progress=sum(t.status in ("in_progress", "needs_changes") for t in tasks), overdue=sum(t.status == "overdue" for t in tasks),
        ),
        projects=[s.ReportProject(title=p.title, role=p.my_role, progress=p.progress) for p in projects],
        milestones=[s.ReportMilestone(title=m.title, project=titles.get(m.project_id, ""), reached=m.reached) for m in list_milestones(db, user)],
        weekly=weekly,
        monthly=monthly(db, user),
        events=[s.ReportEvent(title=e.title, date=e.start_date, status=e.my_status) for e in events if e.my_status],
        achievements=list_achievements(db, user),
        feedback=my_reviews(db, user),
        total_hours=sum(w.hours for w in weekly),
    )  # fmt: skip
