"""
Every number on the dashboards comes from here, so all portals agree.

Verified progress counts only work a mentor approved: approved tasks and deliverables out of all
tasks and deliverables. The percentage a student reports on a task is never used for it.
"""

from collections import defaultdict
from dataclasses import dataclass, field
from datetime import date, datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import Deliverable, Document, Issue, Milestone, ProgressEntry, Project, ProjectMember, Task, User
from app.modules.student.rules import effective_status

LIFECYCLE = ("Created", "Team assigned", "Planned", "Tasks allocated", "Execution", "Submission", "Review", "Approval", "Completion", "Archival")


def local_day(d: datetime) -> date:
    """Timestamps are UTC; due dates are calendar days where the server runs."""
    if d.tzinfo is None:
        d = d.replace(tzinfo=timezone.utc)
    return d.astimezone().date()


def percent(part: int, whole: int) -> int | None:
    """None means "nothing to measure yet", which is not the same as 0%."""
    return round(part / whole * 100) if whole else None


def monday(d: date) -> date:
    return d - timedelta(days=d.weekday())


@dataclass
class Snapshot:
    """All the rows behind the numbers for a set of projects, loaded once."""

    now: date
    projects: dict[str, Project] = field(default_factory=dict)
    members: list[tuple[ProjectMember, User]] = field(default_factory=list)
    tasks: list[Task] = field(default_factory=list)
    milestones: list[Milestone] = field(default_factory=list)
    deliverables: list[Deliverable] = field(default_factory=list)
    documents: list[Document] = field(default_factory=list)
    issues: list[Issue] = field(default_factory=list)
    weekly: list[ProgressEntry] = field(default_factory=list)

    def status(self, t: Task) -> str:
        return effective_status(t.status, t.due_date, self.now)

    def students(self, project_id: str | None = None) -> dict[str, User]:
        """The people doing the work: members and leads, not mentors."""
        return {u.id: u for m, u in self.members if m.team_role != "mentor" and (project_id is None or m.project_id == project_id)}

    def label(self, user: User, project_id: str) -> str:
        """What to call someone next to a comment: student, lead, mentor or admin."""
        role = next((m.team_role for m, u in self.members if u.id == user.id and m.project_id == project_id), None)
        return "student" if role == "member" else role or user.role


def load(db: Session, project_ids: list[str]) -> Snapshot:
    def rows(model, *options):
        return list(db.scalars(select(model).where(model.project_id.in_(project_ids)).options(*options)))

    snap = Snapshot(now=date.today())
    snap.projects = {p.id: p for p in db.scalars(select(Project).where(Project.id.in_(project_ids)).order_by(Project.title))}
    snap.members = [(m, u) for m, u in db.execute(select(ProjectMember, User).join(User, User.id == ProjectMember.user_id).where(ProjectMember.project_id.in_(project_ids)).order_by(User.full_name))]
    snap.tasks = rows(Task, selectinload(Task.submissions), selectinload(Task.reviews), selectinload(Task.student))
    snap.milestones = rows(Milestone)
    snap.deliverables = rows(Deliverable)
    snap.documents = rows(Document, selectinload(Document.versions), selectinload(Document.reviews), selectinload(Document.student))
    snap.issues = rows(Issue, selectinload(Issue.reporter))
    snap.weekly = list(db.scalars(select(ProgressEntry).where(ProgressEntry.student_id.in_(list(snap.students())))))
    return snap


# --------------------------------------------------------------------------- measures on a set of tasks


def completion(tasks: list[Task]) -> int | None:
    return percent(sum(t.status == "approved" for t in tasks), len(tasks))


def on_time(tasks: list[Task], now: date) -> int | None:
    """First hand-in on or before the due date, out of tasks handed in or past their due date."""
    good = judged = 0
    for t in tasks:
        first = local_day(t.submissions[0].submitted_at) if t.submissions else None
        if first is None and (t.due_date >= now or t.status == "approved"):
            continue
        judged += 1
        good += first is not None and first <= t.due_date
    return percent(good, judged)


def _all_reviews(tasks: list[Task], docs: list[Document]) -> list:
    return [r for t in tasks for r in t.reviews] + [r for d in docs for r in d.reviews]


def technical_score(tasks: list[Task], docs: list[Document]) -> float | None:
    """Average of the mentor's 1 to 5 scores."""
    values = [v for r in _all_reviews(tasks, docs) if r.stage == "mentor" for v in (r.scores or {}).values()]
    return round(sum(values) / len(values), 1) if values else None


def revision_rate(tasks: list[Task], docs: list[Document]) -> int | None:
    """Corrections asked for, out of everything handed in."""
    handed_in = sum(len(t.submissions) for t in tasks) + sum(len(d.versions) for d in docs)
    return percent(min(handed_in, sum(r.decision == "needs_changes" for r in _all_reviews(tasks, docs))), handed_in)


def reporting_weeks(snap: Snapshot, memberships: list[ProjectMember], since: date | None = None) -> set[date]:
    """The finished weeks (by Monday) in which these memberships called for an update: after joining, while the project ran."""
    weeks: set[date] = set()
    for mem in memberships:
        p = snap.projects[mem.project_id]
        if p.status == "Planning":
            continue  # nothing is expected before the project starts
        first = max(d for d in (local_day(mem.joined_at), p.start_date, since) if d)
        ended = min((local_day(d) for d in (p.completed_at, p.archived_at) if d), default=snap.now)
        week = monday(first)
        while week < monday(min(ended, snap.now)):
            weeks.add(week)
            week += timedelta(days=7)
    return weeks


def reporting(entries: list[ProgressEntry], weeks: set[date]) -> int | None:
    """Weeks with a progress update, out of the weeks that called for one."""
    return percent(len(weeks & {w.week_start for w in entries}), len(weeks))


def workload(open_tasks: int) -> str:
    return "light" if open_tasks <= 2 else "balanced" if open_tasks <= 5 else "heavy"


# --------------------------------------------------------------------------- one project


def milestone_reached(snap: Snapshot, m: Milestone) -> bool:
    inside = [t for t in snap.tasks if t.milestone_id == m.id]
    return bool(inside) and all(t.status == "approved" for t in inside)


def verified_progress(snap: Snapshot, project_id: str) -> int:
    tasks = [t for t in snap.tasks if t.project_id == project_id]
    outputs = [d for d in snap.deliverables if d.project_id == project_id]
    done = sum(t.status == "approved" for t in tasks) + sum(d.approved_at is not None for d in outputs)
    return percent(done, len(tasks) + len(outputs)) or 0


def health(snap: Snapshot, p: Project) -> tuple[str, list[str]]:
    """("on_track" | "at_risk" | "delayed" | "not_started" | "completed" | "archived", the reasons)."""
    if p.archived_at:
        return "archived", []
    if p.status == "Completed":
        return "completed", []
    tasks = [t for t in snap.tasks if t.project_id == p.id]
    if p.status == "Planning" and not tasks:
        return "not_started", []
    open_tasks = [t for t in tasks if t.status not in ("approved", "submitted")]
    late = [t for t in tasks if snap.status(t) == "overdue" or (t.status in ("needs_changes", "blocked") and t.due_date < snap.now)]
    late_outputs = [d for d in snap.deliverables if d.project_id == p.id and d.approved_at is None and d.due_date < snap.now]
    issues = [i for i in snap.issues if i.project_id == p.id and i.status != "resolved"]
    escalated = [i for i in issues if i.status == "escalated"]
    done = verified_progress(snap, p.id)
    reasons = []
    if p.end_date and p.end_date < snap.now:
        reasons.append("Past its end date")
    if late:
        reasons.append(f"{len(late)} overdue task{'s' if len(late) != 1 else ''}")
    if late_outputs:
        reasons.append(f"{len(late_outputs)} overdue deliverable{'s' if len(late_outputs) != 1 else ''}")
    if escalated:
        reasons.append(f"{len(escalated)} escalated blocker{'s' if len(escalated) != 1 else ''}")
    elif any(i.severity == "high" for i in issues):
        reasons.append("High severity blocker open")
    if p.end_date and p.end_date > p.start_date and snap.now > p.start_date:
        elapsed = min(100, round((snap.now - p.start_date).days / (p.end_date - p.start_date).days * 100))
        if elapsed - done > 25:
            reasons.append(f"{elapsed}% of the time used, {done}% verified")
    delayed = (p.end_date is not None and p.end_date < snap.now) or (open_tasks and len(late) / len(open_tasks) >= 0.5 and len(late) >= 2)
    return ("delayed" if delayed else "at_risk" if reasons else "on_track"), reasons


def lifecycle_stage(snap: Snapshot, p: Project) -> int:
    """Index into LIFECYCLE, read from what has actually happened in the project."""
    tasks = [t for t in snap.tasks if t.project_id == p.id]
    docs = [d for d in snap.documents if d.project_id == p.id]
    outputs = [d for d in snap.deliverables if d.project_id == p.id]
    roles = {m.team_role for m, u in snap.members if m.project_id == p.id}
    if p.archived_at:
        return 9
    if p.status == "Completed":
        return 8
    if (tasks or outputs) and all(t.status == "approved" for t in tasks) and all(d.approved_at for d in outputs):
        return 7
    if any(t.review_stage == "mentor" for t in tasks) or any(d.status == "mentor_review" for d in docs):
        return 6
    if any(t.status == "submitted" for t in tasks) or any(d.status == "leader_review" for d in docs):
        return 5
    if any(t.status != "assigned" for t in tasks):
        return 4
    if tasks:
        return 3
    if outputs or any(m.project_id == p.id for m in snap.milestones):
        return 2
    return 1 if {"member", "lead", "mentor"} <= roles else 0


# --------------------------------------------------------------------------- trend


def weekly_trend(snap: Snapshot, weeks: int = 8) -> list[dict]:
    """Tasks due and tasks approved in each of the last weeks, oldest first."""
    this_week = monday(snap.now)
    due: dict[date, int] = defaultdict(int)
    approved: dict[date, int] = defaultdict(int)
    for t in snap.tasks:
        due[monday(t.due_date)] += 1
        if t.approved_at:
            approved[monday(local_day(t.approved_at))] += 1
    starts = [this_week - timedelta(days=7 * i) for i in range(weeks - 1, -1, -1)]
    return [{"week": w, "due": due[w], "approved": approved[w]} for w in starts]
