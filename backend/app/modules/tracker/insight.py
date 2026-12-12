"""Dashboards, analytics, calendar, search, notifications and the audit log."""

from datetime import date, datetime, time, timedelta

from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import current_user
from app.models import AuditLog, Event, Meeting, Notification, Project, ProjectMember, User, WeeklyPlan
from app.modules.student import service as student
from app.modules.tracker import access, views
from app.modules.tracker import metrics as m
from app.modules.tracker.access import fail
from app.modules.tracker.events import is_for
from app.modules.tracker.people import mentor_numbers, person_row, student_numbers
from app.modules.tracker.reminders import send_reminders
from app.modules.tracker.work import live, queue

router = APIRouter(tags=["insight"])
Db = Depends(get_db)
Me = Depends(current_user)


def _s(n: int, word: str) -> str:
    return f"{n} {word}{'' if n == 1 else 's'}"


def _attention(db: Session, me: User, snap: m.Snapshot, waiting: list[dict], roles: dict[str, str]) -> list[dict]:
    """The things this person should look at, most urgent first."""
    out: list[dict] = []

    def add(title: str, meta: str, path: str) -> None:
        out.append({"title": title, "meta": meta, "path": path})

    running = [p for p in snap.projects.values() if p.status != "Completed"]
    if access.is_admin(me):
        pending = db.scalar(select(func.count()).select_from(User).where(User.status == "pending")) or 0
        if pending:
            add(f"{_s(pending, 'account')} waiting for approval", "Students cannot sign in until you approve them", "/people/approvals")
        idle = db.scalar(select(func.count()).select_from(User).where(User.role == "student", User.is_active, User.id.not_in(select(ProjectMember.user_id)))) or 0
        if idle:
            add(f"{_s(idle, 'student')} not in any project", "Add them to a team", "/people?kind=unassigned")
        planned = sum(p.status == "Planning" for p in running)
        if planned:
            add(f"{_s(planned, 'project')} planned but not started", "Start the semester with the real dates", "/projects")
        for p in running:
            filled = {a.team_role for a, _ in snap.members if a.project_id == p.id}
            gaps = [word for role, word in (("lead", "team lead"), ("mentor", "mentor"), ("member", "members")) if role not in filled]
            if gaps:
                add(f"{p.title} has no {' or '.join(gaps)}", "Team allocation", f"/projects/{p.id}")
    elif waiting:
        add(f"{_s(len(waiting), 'submission')} waiting for your review", f"Oldest: {waiting[0]['title']}", "/reviews")
    for i in sorted((i for i in snap.issues if i.status == "escalated" or (i.status == "open" and i.severity == "high")), key=lambda i: i.status):
        add(i.title, f"{'Escalated' if i.status == 'escalated' else 'High severity'} {i.kind} · {snap.projects[i.project_id].title}", "/issues")
    for p in running:
        state, reasons = m.health(snap, p)
        if state == "delayed":
            add(f"{p.title} is delayed", " · ".join(reasons), f"/projects/{p.id}")
    if "lead" in roles.values():
        planned = set(db.scalars(select(WeeklyPlan.project_id).where(WeeklyPlan.week_start == m.monday(snap.now))))
        for p in running:
            if roles.get(p.id) == "lead" and p.status == "Active" and p.id not in planned:
                add(f"Plan this week for {p.title}", "No weekly objectives set yet", f"/projects/{p.id}?tab=weekly")
    return out[:6]


def _team_counts(snap: m.Snapshot) -> dict[str, int]:
    """Active people by role in the running projects. A student mentor who also leads counts in both."""
    running = [(a, u) for a, u in snap.members if u.is_active and snap.projects[a.project_id].status != "Completed"]
    guides = {u.id: u.role for a, u in running if a.guides}
    return {
        "teamLeads": len({u.id for a, u in running if a.team_role == "lead"}),
        "studentMentors": sum(role == "student" for role in guides.values()),
        "staffMentors": sum(role != "student" for role in guides.values()),
    }


def _deadlines(snap: m.Snapshot, limit: int = 6) -> list[dict]:
    """Open deliverables, milestones and tasks by due date, overdue ones first."""
    horizon = snap.now + timedelta(days=21)
    rows = [("deliverable", d.title, d.due_date, d.project_id, f"/projects/{d.project_id}?tab=plan") for d in snap.deliverables if d.approved_at is None]
    rows += [("milestone", x.title, x.due_date, x.project_id, f"/projects/{x.project_id}?tab=plan") for x in snap.milestones if not m.milestone_reached(snap, x)]
    rows += [("task", t.title, t.due_date, t.project_id, f"/tasks/{t.id}") for t in snap.tasks if t.status not in ("approved", "submitted")]
    rows = sorted((r for r in rows if r[2] <= horizon), key=lambda r: r[2])[:limit]
    return [{"type": k, "title": t, "dueDate": d, "projectTitle": snap.projects[p].title, "path": path, "late": d < snap.now} for k, t, d, p, path in rows]


@router.get("/overview")
def overview(scope: access.Scope = "", db: Session = Db, me: User = Me):
    roles = access.managed(db, me, scope)
    send_reminders(db, me)
    snap = live(m.load(db, list(roles)))
    waiting = queue(snap, me, roles)
    if access.is_admin(me):
        students = db.scalar(select(func.count()).select_from(User).where(User.role == "student", User.is_active)) or 0
    else:
        students = sum(u.is_active for u in snap.students().values())
    return {
        "counts": {
            "students": students, **_team_counts(snap), "activeProjects": sum(p.status == "Active" for p in snap.projects.values()), "projects": len(snap.projects),
            "tasks": len(snap.tasks), "completedTasks": sum(t.status == "approved" for t in snap.tasks), "overdueTasks": sum(snap.status(t) == "overdue" for t in snap.tasks),
            "pendingReviews": len(waiting), "openIssues": sum(i.status != "resolved" for i in snap.issues),
            "pendingDeliverables": sum(d.approved_at is None for d in snap.deliverables),
        },
        "attention": _attention(db, me, snap, waiting, roles), "queue": waiting[:6], "deadlines": _deadlines(snap),
        "projects": [views.project_row(snap, p, roles[p.id]) for p in snap.projects.values()], "trend": m.weekly_trend(snap),
    }  # fmt: skip


@router.get("/analytics")
def analytics(days: int = Query(0, ge=0, le=366), scope: access.Scope = "", db: Session = Db, me: User = Me):
    """days=0 covers everything. Otherwise: work that was due, or approved, in the last `days` days."""
    roles = access.managed(db, me, scope)
    snap = live(m.load(db, list(roles)))
    since = snap.now - timedelta(days=days - 1) if days else None

    def in_period(t) -> bool:
        return since is None or since <= t.due_date <= snap.now or (t.approved_at is not None and m.local_day(t.approved_at) >= since)

    tasks = [t for t in snap.tasks if in_period(t)]
    docs = [d for d in snap.documents if since is None or m.local_day(d.updated_at) >= since]
    students = [{**views.person_ref(u), "projects": sum(b.id == u.id and a.team_role != "mentor" for a, b in snap.members), **student_numbers(snap, u.id, since)} for u in snap.students().values() if u.is_active]
    rates = [x["reporting"] for x in students if x["reporting"] is not None]
    projects = []
    for p in snap.projects.values():
        pt, pd = [t for t in tasks if t.project_id == p.id], [d for d in docs if d.project_id == p.id]
        per_student = []
        for a, u in snap.members:
            if a.project_id == p.id and a.team_role != "mentor" and u.is_active:
                per_student.append(m.reporting([w for w in snap.weekly if w.student_id == u.id and w.project_id in (p.id, None)], m.reporting_weeks(snap, [a], since)))
        per_student = [x for x in per_student if x is not None]
        projects.append({
            **views.project_row(snap, p, roles[p.id]), "completion": m.completion(pt), "onTime": m.on_time(pt, snap.now), "technical": m.technical_score(pt, pd), "revisions": m.revision_rate(pt, pd),
            "reporting": round(sum(per_student) / len(per_student)) if per_student else None,
        })  # fmt: skip
    guides = {u.id: u for a, u in snap.members if a.guides and u.is_active}
    mentors = [{**views.person_ref(u), "designation": "student_mentor" if u.role == "student" else "staff_mentor", **mentor_numbers(snap, u.id)} for u in guides.values()]
    return {
        "since": since,
        "summary": {
            "progress": round(sum(p["progress"] for p in projects) / len(projects)) if projects else None, "completion": m.completion(tasks), "onTime": m.on_time(tasks, snap.now),
            "reporting": round(sum(rates) / len(rates)) if rates else None, "technical": m.technical_score(tasks, docs), "revisions": m.revision_rate(tasks, docs),
            "pendingDeliverables": sum(d.approved_at is None for d in snap.deliverables), "milestones": len(snap.milestones), "milestonesReached": sum(m.milestone_reached(snap, x) for x in snap.milestones),
        },
        "projects": projects, "students": students, "mentors": mentors, "trend": m.weekly_trend(snap),
    }  # fmt: skip


@router.get("/calendar")
def calendar(start: date, end: date, scope: access.Scope = "", db: Session = Db, me: User = Me):
    if end < start or (end - start).days > 100:
        raise fail(422, "Choose a range of up to 100 days")
    roles = access.project_roles(db, me, scope)
    snap = live(m.load(db, list(roles)))
    title = {i: p.title for i, p in snap.projects.items()}
    out = []

    def add(kind: str, id_: str, name: str, day: date, project_id: str | None, path: str, done: bool = False, at: str | None = None, late: bool = False) -> None:
        if start <= day <= end:
            out.append({"type": kind, "id": id_, "title": name, "date": day, "at": at, "projectTitle": title.get(project_id or ""), "path": path, "done": done, "late": late})

    for t in snap.tasks:
        if access.sees(roles, scope, me, t.project_id, t.student_id):
            add("task", t.id, t.title if t.student_id == me.id else f"{t.title} ({t.student.full_name})", t.due_date, t.project_id, f"/tasks/{t.id}", t.status == "approved", late=t.status not in ("approved", "submitted") and t.due_date < snap.now)
    for x in snap.milestones:
        reached = m.milestone_reached(snap, x)
        add("milestone", x.id, x.title, x.due_date, x.project_id, f"/projects/{x.project_id}?tab=plan", reached, late=not reached and x.due_date < snap.now)
    for d in snap.deliverables:
        add("deliverable", d.id, d.title, d.due_date, d.project_id, f"/projects/{d.project_id}?tab=plan", d.approved_at is not None, late=d.approved_at is None and d.due_date < snap.now)
    for x in db.scalars(select(Meeting).where(Meeting.project_id.in_(list(snap.projects)))):
        add("meeting", x.id, x.title, m.local_day(x.starts_at), x.project_id, "/meetings", at=views.ts(x.starts_at))
    for e in db.scalars(select(Event).where(Event.start_date.between(start, end))):
        if is_for(db, me, e):
            add("event", e.id, e.title, e.start_date, None, "/events")
    return sorted(out, key=lambda x: (x["date"], x["at"] or "", x["title"]))


@router.get("/search")
def search(q: str = Query(min_length=2, max_length=80), db: Session = Db, me: User = Me):
    """Looks only inside what the person may already see."""
    needle = q.strip().lower()
    if len(needle) < 2:
        raise fail(422, "Type at least two letters")
    roles = access.project_roles(db, me)
    snap = m.load(db, list(roles))

    def hit(*texts: str) -> bool:
        return any(needle in (t or "").lower() for t in texts)

    out = [{"type": "project", "title": p.title, "meta": p.summary, "path": f"/projects/{p.id}"} for p in snap.projects.values() if hit(p.title, p.summary, p.description)]
    if any(role in access.FULL for role in roles.values()):
        for u in db.scalars(select(User).where(User.id.in_(access.visible_people_ids(db, me))).order_by(User.full_name)):
            row = person_row(db, snap, u)
            if hit(u.full_name, u.email, row["rollNumber"], row["department"], *row["skills"]):
                out.append({"type": "person", "title": u.full_name, "meta": " · ".join(x for x in (row["designation"].replace("_", " ").capitalize(), row["department"], row["rollNumber"]) if x), "path": f"/people/{u.id}"})
    for t in snap.tasks:
        if access.sees(roles, "", me, t.project_id, t.student_id) and hit(t.title, t.description):
            out.append({"type": "task", "title": t.title, "meta": f"{t.student.full_name} · {snap.projects[t.project_id].title}", "path": f"/tasks/{t.id}"})
    for d in snap.documents:
        if access.sees(roles, "", me, d.project_id, d.student_id) and hit(d.title, *(v.note for v in d.versions)):
            out.append({"type": "document", "title": d.title, "meta": f"{d.student.full_name} · {snap.projects[d.project_id].title}", "path": f"/documents/{d.id}"})
    return out[:60]


# --------------------------------------------------------------------------- notifications


@router.get("/notifications")
def notifications(db: Session = Db, me: User = Me):
    send_reminders(db, me)
    rows = db.scalars(select(Notification).where(Notification.user_id == me.id).order_by(Notification.created_at.desc()).limit(100))
    return [student.notification_out(n) for n in rows]


@router.get("/notifications/unread")
def unread(db: Session = Db, me: User = Me):
    send_reminders(db, me)
    return {"count": db.scalar(select(func.count()).select_from(Notification).where(Notification.user_id == me.id, Notification.read_at.is_(None))) or 0}


@router.post("/notifications/read-all", status_code=204)
def read_all(db: Session = Db, me: User = Me):
    student.mark_all_read(db, me)
    return Response(status_code=204)


@router.patch("/notifications/{notification_id}/read")
def read_one(notification_id: str, db: Session = Db, me: User = Me):
    return student.mark_read(db, me, notification_id)


# --------------------------------------------------------------------------- audit log


@router.get("/audit-logs")
def audit_logs(q: str = "", entity: str = "", since: date | None = None, offset: int = Query(0, ge=0), db: Session = Db, me: User = Me):
    access.require_admin(me)
    query = select(AuditLog, User, Project.title).join(User, User.id == AuditLog.actor_id).outerjoin(Project, Project.id == AuditLog.project_id)
    if q.strip():
        like = "%" + q.strip().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%"
        query = query.where(or_(AuditLog.detail.ilike(like, escape="\\"), User.full_name.ilike(like, escape="\\")))
    if entity:
        query = query.where(AuditLog.entity == entity)
    if since:
        query = query.where(AuditLog.created_at >= datetime.combine(since, time.min).astimezone())
    rows = db.execute(query.order_by(AuditLog.created_at.desc()).offset(offset).limit(51)).all()
    return {
        "items": [{"id": a.id, "actor": u.full_name, "actorRole": u.role, "action": a.action, "entity": a.entity, "text": a.detail, "projectTitle": title, "at": views.ts(a.created_at)} for a, u, title in rows[:50]],
        "more": len(rows) > 50,
    }
