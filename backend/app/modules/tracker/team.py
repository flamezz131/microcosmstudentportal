"""Blockers and risks, meetings and mentoring sessions."""

from datetime import timezone

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import current_user
from app.models import ActionItem, Issue, Meeting, Project, Task, User, utcnow
from app.modules.tracker import access, views
from app.modules.tracker import schemas as s
from app.modules.tracker.access import fail
from app.services.activity import log, notify_all

router = APIRouter(tags=["team"])
Db = Depends(get_db)
Me = Depends(current_user)


def admins(db: Session) -> list[User]:
    return list(db.scalars(select(User).where(User.role == "admin", User.is_active)))


# --------------------------------------------------------------------------- issues


def _issue_out(db: Session, me: User, i: Issue) -> dict:
    t = db.get(Task, i.task_id) if i.task_id else None
    return views.issue(i, db.get(Project, i.project_id).title, t.title if t else None, access.role_in(db, me, i.project_id))


@router.get("/issues")
def list_issues(project_id: str | None = None, scope: access.Scope = "", db: Session = Db, me: User = Me):
    """Members see the ones they reported. Leads, mentors and admins see all of them in their projects."""
    roles = {access.get_project(db, me, project_id).id: access.role_in(db, me, project_id)} if project_id else access.project_roles(db, me, scope)
    rows = db.scalars(select(Issue).where(Issue.project_id.in_(list(roles))).order_by(Issue.created_at.desc()))
    return [_issue_out(db, me, i) for i in rows if access.sees(roles, scope, me, i.project_id, i.reporter_id)]


@router.post("/issues", status_code=201)
def report_issue(body: s.IssueInput, db: Session = Db, me: User = Me):
    p = access.get_editable_project(db, me, body.project_id, "member", "lead", "mentor")
    if body.task_id:
        t = db.get(Task, body.task_id)
        if t is None or t.project_id != p.id or (access.role_in(db, me, p.id) == "member" and t.student_id != me.id):
            raise fail(422, "That task is not part of this project")
    i = Issue(reporter_id=me.id, **{**body.model_dump(), "task_id": body.task_id or None})
    db.add(i)
    db.flush()
    notify_all(db, access.members(db, p.id, "lead", "mentor"), "blocker", f"New {i.kind} in {p.title}", f"{me.full_name}: {i.title}", "/issues", skip=me)
    log(db, me, "report", "issue", i.id, f"Reported a {i.kind}: {i.title}", p.id)
    db.commit()
    return _issue_out(db, me, i)


@router.patch("/issues/{issue_id}")
def change_issue(issue_id: str, body: s.IssueChange, db: Session = Db, me: User = Me):
    i = db.get(Issue, issue_id)
    role = access.role_in(db, me, i.project_id) if i else None
    if role is None or (role == "member" and i.reporter_id != me.id):
        raise fail(404, "Blocker not found")
    p = access.get_editable_project(db, me, i.project_id, "member", *access.FULL)
    if body.action == "escalate":
        if role not in ("lead", "mentor"):
            raise fail(403, "The team lead or the mentor can escalate this.")
        if i.status != "open":
            raise fail(409, "Only an open blocker can be escalated.")
        i.status = "escalated"
        notify_all(db, admins(db), "blocker", "Blocker escalated", f"{p.title}: {i.title}", "/issues", skip=me)
    elif body.action == "resolve":
        if i.status == "resolved":
            raise fail(409, "This is already resolved.")
        if len(body.resolution) < 5:
            raise fail(422, "Write how it was resolved")
        i.status, i.resolution, i.resolved_at = "resolved", body.resolution, utcnow()
        notify_all(db, [i.reporter], "blocker", "Blocker resolved", f"“{i.title}”: {body.resolution}", "/issues", skip=me)
    else:
        if i.status != "resolved":
            raise fail(409, "Only a resolved blocker can be reopened.")
        i.status, i.resolution, i.resolved_at = "open", "", None
    verb = {"escalate": "Escalated", "resolve": "Resolved", "reopen": "Reopened"}[body.action]
    log(db, me, body.action, "issue", i.id, f"{verb} the {i.kind} “{i.title}”", p.id)
    db.commit()
    return _issue_out(db, me, i)


# --------------------------------------------------------------------------- meetings


def _meeting(db: Session, me: User, meeting_id: str) -> Meeting:
    x = db.get(Meeting, meeting_id)
    if x is None or access.role_in(db, me, x.project_id) is None:
        raise fail(404, "Meeting not found")
    return x


def _own_meeting(db: Session, me: User, meeting_id: str) -> Meeting:
    """Mentoring records belong to the mentor. Other meetings can also be changed by an admin."""
    x = _meeting(db, me, meeting_id)
    if x.created_by != me.id and (x.kind == "mentoring" or not access.is_admin(me)):
        raise fail(403, "Only the person who recorded this can change it.")
    return x


def _check_body(db: Session, me: User, body: s.MeetingInput) -> Project:
    p = access.get_editable_project(db, me, body.project_id, *access.FULL)
    if body.kind == "mentoring" and access.role_in(db, me, p.id) != "mentor":
        raise fail(403, "Only the project's mentor records mentoring sessions.")
    team = {u.id for u in access.members(db, p.id)}
    if any(a.owner_id and a.owner_id not in team for a in body.action_items):
        raise fail(422, "An action item owner must be on the project team")
    return p


def _set_items(x: Meeting, items: list[s.ActionItemInput]) -> None:
    have = {a.id: a for a in x.action_items}
    keep = []
    for i in items:
        row = have.pop(i.id or "", None) or ActionItem()
        row.text, row.owner_id, row.due_date, row.done = i.text, i.owner_id or None, i.due_date, i.done
        keep.append(row)
    x.action_items = keep


@router.get("/meetings")
def list_meetings(project_id: str | None = None, scope: access.Scope = "", db: Session = Db, me: User = Me):
    roles = {access.get_project(db, me, project_id).id: access.role_in(db, me, project_id)} if project_id else access.project_roles(db, me, scope)
    rows = db.execute(select(Meeting, Project.title).join(Project, Project.id == Meeting.project_id).where(Meeting.project_id.in_(list(roles))).order_by(Meeting.starts_at.desc()))
    return [views.meeting(x, title, me, roles[x.project_id]) for x, title in rows]


@router.post("/meetings", status_code=201)
def create_meeting(body: s.MeetingInput, db: Session = Db, me: User = Me):
    p = _check_body(db, me, body)
    x = Meeting(project_id=p.id, kind=body.kind, title=body.title, starts_at=body.starts_at.astimezone(timezone.utc), location=body.location, minutes=body.minutes, created_by=me.id)
    _set_items(x, body.action_items)
    db.add(x)
    db.flush()
    word = "mentoring session" if x.kind == "mentoring" else "meeting"
    notify_all(db, access.members(db, p.id), "meeting", f"New {word}", f"“{x.title}” in {p.title}.", "/meetings", skip=me)
    log(db, me, "create", "meeting", x.id, f"Added the {word} “{x.title}”", p.id)
    db.commit()
    db.refresh(x)
    return views.meeting(x, p.title, me, access.role_in(db, me, p.id))


@router.put("/meetings/{meeting_id}")
def edit_meeting(meeting_id: str, body: s.MeetingInput, db: Session = Db, me: User = Me):
    x = _own_meeting(db, me, meeting_id)
    if body.project_id != x.project_id or body.kind != x.kind:
        raise fail(422, "The project and type of a meeting cannot change")
    p = _check_body(db, me, body)
    x.title, x.starts_at, x.location, x.minutes = body.title, body.starts_at.astimezone(timezone.utc), body.location, body.minutes
    _set_items(x, body.action_items)
    log(db, me, "update", "meeting", x.id, f"Updated “{x.title}”", p.id)
    db.commit()
    db.refresh(x)
    return views.meeting(x, p.title, me, access.role_in(db, me, p.id))


@router.delete("/meetings/{meeting_id}", status_code=204)
def delete_meeting(meeting_id: str, db: Session = Db, me: User = Me):
    x = _own_meeting(db, me, meeting_id)
    access.get_editable_project(db, me, x.project_id, *access.FULL)
    log(db, me, "delete", "meeting", x.id, f"Deleted the meeting “{x.title}”", x.project_id)
    db.delete(x)
    db.commit()


@router.patch("/action-items/{item_id}")
def tick_item(item_id: str, body: s.DoneInput, db: Session = Db, me: User = Me):
    a = db.get(ActionItem, item_id)
    if a is None:
        raise fail(404, "Action item not found")
    x = _meeting(db, me, a.meeting_id)
    if access.role_in(db, me, x.project_id) == "member" and a.owner_id != me.id:
        raise fail(403, "This action item belongs to someone else.")
    p = db.get(Project, x.project_id)
    access.check_open(p)
    a.done = body.done
    db.commit()
    return views.meeting(x, p.title, me, access.role_in(db, me, p.id))
