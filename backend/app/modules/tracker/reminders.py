"""
Reminders are worked out when someone opens the portal, so no background worker is needed.
Each one has a key, and the database refuses a second notification with the same key.
"""

from datetime import date, timedelta

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models import ActionItem, Deliverable, Event, EventRegistration, Issue, Meeting, Milestone, Notification, ProgressEntry, Project, ProjectMember, ProjectReport, Task, User
from app.modules.tracker.events import is_for
from app.services.activity import notify

OPEN_TASKS = ("assigned", "in_progress", "needs_changes", "blocked")


def _when(due: date, now: date) -> str:
    n = (due - now).days
    return "today" if n == 0 else "tomorrow" if n == 1 else f"in {n} days"


def _wanted(db: Session, user: User, now: date) -> list[tuple[str, str, str, str, str]]:
    """(key, type, title, body, path) for everything this person should be reminded of now."""
    out: list[tuple[str, str, str, str, str]] = []

    def running(*team_roles: str):
        return select(ProjectMember.project_id).join(Project, Project.id == ProjectMember.project_id).where(
            ProjectMember.user_id == user.id, ProjectMember.team_role.in_(team_roles), Project.archived_at.is_(None), Project.status != "Completed")  # fmt: skip

    live, led = running("member", "lead"), running("lead")
    active = live.where(Project.status == "Active")  # weekly updates are expected only once a project has started
    leads = db.scalar(led.limit(1)) is not None
    if user.role == "student":
        for e in db.scalars(select(Event).where(Event.registration_deadline.between(now, now + timedelta(days=2)))):
            if is_for(db, user, e) and db.get(EventRegistration, (e.id, user.id)) is None:
                out.append((f"event:{e.id}:{e.registration_deadline}", "event_deadline", "Last days to apply", f"“{e.title}” closes {_when(e.registration_deadline, now)}.", "/events"))
        for t in db.scalars(select(Task).where(Task.student_id == user.id, Task.project_id.in_(live), Task.status.in_(OPEN_TASKS), Task.due_date <= now + timedelta(days=2))):
            if t.due_date < now:
                out.append((f"late:{t.id}:{t.due_date}", "task_overdue", "Task overdue", f"“{t.title}” was due on {t.due_date:%d %b}.", f"/tasks/{t.id}"))
            else:
                out.append((f"soon:{t.id}:{t.due_date}", "task_due_soon", "Task due soon", f"“{t.title}” is due {_when(t.due_date, now)}.", f"/tasks/{t.id}"))
        week = now - timedelta(days=now.weekday())
        if now.weekday() >= 3 and db.scalar(active.limit(1)) and not db.scalar(select(ProgressEntry.id).where(ProgressEntry.student_id == user.id, ProgressEntry.week_start == week).limit(1)):
            out.append((f"weekly:{week}", "weekly_report_due", "Weekly update due", "You have not sent this week's progress update yet.", "/progress"))
    if leads:
        for t in db.scalars(select(Task).where(Task.project_id.in_(led), Task.student_id != user.id, Task.status.in_(OPEN_TASKS), Task.due_date < now)):
            out.append((f"late:{t.id}:{t.due_date}", "task_overdue", "A team task is overdue", f"{t.student.full_name}: “{t.title}” was due on {t.due_date:%d %b}.", f"/tasks/{t.id}"))
        week = now - timedelta(days=now.weekday())
        for p in db.scalars(select(Project).where(Project.id.in_(led), Project.status == "Active", Project.start_date <= now)):
            if now.weekday() >= 4 and not db.scalar(select(ProjectReport.id).where(ProjectReport.project_id == p.id, ProjectReport.week_start == week)):
                out.append((f"report:{p.id}:{week}", "weekly_report_due", "Weekly project report due", f"Send this week's report for “{p.title}”.", "/lead/report"))
        for i in db.scalars(select(Issue).where(Issue.project_id.in_(led), Issue.status == "open", Issue.severity == "high")):
            out.append((f"issue:{i.id}", "blocker", "High severity blocker", f"“{i.title}” is still open.", "/issues"))
    if user.role == "student":
        for m in db.scalars(select(Milestone).where(Milestone.project_id.in_(live), Milestone.due_date.between(now, now + timedelta(days=5)))):
            out.append((f"milestone:{m.id}:{m.due_date}", "milestone_due", "Milestone coming up", f"“{m.title}” is due {_when(m.due_date, now)}.", f"/projects/{m.project_id}"))
        for d in db.scalars(select(Deliverable).where(Deliverable.project_id.in_(live), Deliverable.approved_at.is_(None), Deliverable.due_date <= now + timedelta(days=3))):
            text = f"“{d.title}” was due on {d.due_date:%d %b}." if d.due_date < now else f"“{d.title}” is due {_when(d.due_date, now)}."
            out.append((f"deliverable:{d.id}:{d.due_date}:{d.due_date < now}", "deliverable_due", "Deliverable needs attention", text, f"/projects/{d.project_id}"))
    if user.role != "admin":
        for a, m in db.execute(select(ActionItem, Meeting).join(Meeting, Meeting.id == ActionItem.meeting_id).where(ActionItem.owner_id == user.id, ActionItem.done.is_(False), ActionItem.due_date <= now + timedelta(days=1))):
            out.append((f"action:{a.id}", "meeting", "Action item due", f"“{a.text}” from {m.title}.", "/meetings"))
    return out


def send_reminders(db: Session, user: User) -> None:
    wanted = _wanted(db, user, date.today())
    if not wanted:
        return
    have = set(db.scalars(select(Notification.dedupe_key).where(Notification.user_id == user.id, Notification.dedupe_key.in_([w[0] for w in wanted]))))
    fresh = [w for w in wanted if w[0] not in have]
    if not fresh:
        return
    for key, type_, title, body, path in fresh:
        notify(db, user, type_, title, body, path, key)
    try:
        db.commit()
    except IntegrityError:  # another request sent the same reminders a moment ago
        db.rollback()
