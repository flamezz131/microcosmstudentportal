"""Tasks, documents and the review queue."""

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import current_user
from app.models import Deliverable, Document, DocumentReview, DocumentVersion, Milestone, Project, Review, Task, TaskComment, User, new_id, utcnow
from app.modules.student.service import clean_links
from app.modules.tracker import access, views, workflow
from app.modules.tracker import metrics as m
from app.modules.tracker import schemas as s
from app.modules.tracker.access import fail
from app.modules.tracker.projects import PLANNERS
from app.services.activity import log, notify_all

router = APIRouter(tags=["work"])
Db = Depends(get_db)
Me = Depends(current_user)


def _roles(db: Session, me: User, project_id: str | None, scope: access.Scope) -> dict[str, str]:
    """The projects a list covers: one that was asked for, or everything in scope."""
    if project_id:
        return {access.get_project(db, me, project_id).id: access.role_in(db, me, project_id)}
    return access.project_roles(db, me, scope)


def _own_or_staff(db: Session, me: User, row, label: str):
    """Members reach their own records only. Leads, mentors and admins reach every record in their projects."""
    role = access.role_in(db, me, row.project_id) if row is not None else None
    if role is None or (role not in access.FULL and row.student_id != me.id):
        raise fail(404, f"{label} not found")
    return row


# --------------------------------------------------------------------------- tasks


def _task(db: Session, me: User, task_id: str) -> Task:
    return _own_or_staff(db, me, db.get(Task, task_id), "Task")


def _task_out(db: Session, me: User, t: Task) -> dict:
    group = list(db.scalars(select(Task).where(Task.group_id == t.group_id))) if t.group_id else []
    return views.task_detail(m.load(db, [t.project_id]), t, group, access.role_in(db, me, t.project_id), workflow.review_as(db, me, t.project_id, t.review_stage if t.status == "submitted" else None, t.student_id))


def _check_milestone(db: Session, project_id: str, milestone_id: str | None) -> None:
    if milestone_id:
        row = db.get(Milestone, milestone_id)
        if row is None or row.project_id != project_id:
            raise fail(422, "That milestone is not part of this project")


@router.get("/tasks")
def list_tasks(project_id: str | None = None, scope: access.Scope = "", db: Session = Db, me: User = Me):
    roles = _roles(db, me, project_id, scope)
    snap = m.load(db, list(roles))
    live = [t for t in snap.tasks if (project_id or snap.projects[t.project_id].archived_at is None) and access.sees(roles, scope, me, t.project_id, t.student_id)]
    return [views.task(snap, t) for t in sorted(live, key=lambda t: t.due_date)]


@router.post("/tasks", status_code=201)
def create_tasks(body: s.TaskInput, db: Session = Db, me: User = Me):
    """One student: an individual task. Several: a group task, tracked separately for each of them."""
    p = access.get_editable_project(db, me, body.project_id, *PLANNERS)
    if p.status == "Completed":
        raise fail(409, "This project is complete. Reopen it to add tasks.")
    _check_milestone(db, p.id, body.milestone_id)
    team = {u.id: u for u in access.team(db, p.id)}
    ids = list(dict.fromkeys(body.student_ids))
    if any(i not in team for i in ids):
        raise fail(422, "Every student must be an active member of the project")
    group = new_id() if len(ids) > 1 else None
    rows = [
        Task(project_id=p.id, milestone_id=body.milestone_id or None, student_id=i, assigned_by=me.id, title=body.title, description=body.description,
             priority=body.priority, due_date=body.due_date, group_id=group)
        for i in ids
    ]  # fmt: skip
    db.add_all(rows)
    db.flush()
    for t in rows:
        notify_all(db, [team[t.student_id]], "task_assigned", "New task", f"“{t.title}” in {p.title}, due {t.due_date:%d %b}.", f"/tasks/{t.id}")
    who = f"{len(ids)} students" if group else team[ids[0]].full_name
    log(db, me, "create", "task", rows[0].id, f"Assigned “{body.title}” to {who}", p.id)
    db.commit()
    snap = m.load(db, [p.id])
    new = {r.id for r in rows}
    return [views.task(snap, t) for t in snap.tasks if t.id in new]


@router.get("/tasks/{task_id}")
def get_task(task_id: str, db: Session = Db, me: User = Me):
    return _task_out(db, me, _task(db, me, task_id))


@router.patch("/tasks/{task_id}")
def edit_task(task_id: str, body: s.TaskEdit, db: Session = Db, me: User = Me):
    t = _task(db, me, task_id)
    access.get_editable_project(db, me, t.project_id, *PLANNERS)
    admin = access.is_admin(me)
    if t.status == "approved" and not admin:
        raise fail(409, "An approved task cannot be changed.")
    if body.status is not None and not admin:
        raise fail(403, "Only an admin can set a task's status directly.")
    changes = {k: v or None if k == "milestone_id" else v for k, v in body.model_dump(exclude_unset=True).items() if v is not None or k == "milestone_id"}
    _check_milestone(db, t.project_id, changes.get("milestone_id"))
    moved = "due_date" in changes and changes["due_date"] != t.due_date
    for k, v in changes.items():
        setattr(t, k, v)
    if "status" in changes:  # an admin decision: keep the review fields in step
        t.review_stage = "mentor" if t.status == "submitted" else None
        t.approved_at = (t.approved_at or utcnow()) if t.status == "approved" else None
        t.progress = 100 if t.status in ("approved", "submitted") else min(t.progress, 95)
        notify_all(db, [t.student], "task_approved" if t.status == "approved" else "task_assigned", "Task updated by an admin", f"“{t.title}” is now {t.status.replace('_', ' ')}.", f"/tasks/{t.id}")
    if moved:
        notify_all(db, [t.student], "task_assigned", "Deadline changed", f"“{t.title}” is now due {t.due_date:%d %b}.", f"/tasks/{t.id}")
    log(db, me, "update", "task", t.id, f"Updated “{t.title}”" + (f", now due {t.due_date:%d %b}" if moved else ""), t.project_id)
    db.commit()
    return _task_out(db, me, t)


@router.delete("/tasks/{task_id}", status_code=204)
def delete_task(task_id: str, db: Session = Db, me: User = Me):
    t = _task(db, me, task_id)
    access.get_editable_project(db, me, t.project_id, *PLANNERS)
    if t.submissions and not access.is_admin(me):
        raise fail(409, "This task has submitted work, so it stays on record.")
    log(db, me, "delete", "task", t.id, f"Deleted “{t.title}”", t.project_id)
    db.delete(t)
    db.commit()


@router.post("/tasks/{task_id}/comments", status_code=201)
def comment(task_id: str, body: s.FeedbackInput, db: Session = Db, me: User = Me):
    t = _task(db, me, task_id)
    workflow.check_project_open(db, t.project_id)
    db.add(TaskComment(task_id=t.id, author_id=me.id, text=body.text))
    notify_all(db, [t.student], "feedback_received", f"{me.full_name} commented", body.text[:200], f"/tasks/{t.id}", skip=me)
    db.commit()
    db.refresh(t)
    return _task_out(db, me, t)


@router.post("/tasks/{task_id}/review")
def review_task(task_id: str, body: s.ReviewInput, db: Session = Db, me: User = Me):
    t = _task(db, me, task_id)
    p = access.get_editable_project(db, me, t.project_id, *access.FULL)
    stage = t.review_stage if t.status == "submitted" else None
    role = workflow.review_as(db, me, p.id, stage, t.student_id)
    scores = workflow.check_review(me, role, stage, body.decision, body.text, body.scores)
    db.add(Review(task_id=t.id, mentor_id=me.id, decision=body.decision, text=body.text, stage=workflow.STAGE_OF[role], scores=scores))
    link = f"/tasks/{t.id}"
    if body.decision == "needs_changes":
        t.status, t.review_stage = "needs_changes", None
        notify_all(db, [t.student], "changes_requested", "Changes requested on a task", f"{me.full_name} asked for changes on “{t.title}”.", link)
        log(db, me, "review", "task", t.id, f"Asked for changes on “{t.title}”", p.id, "feedback")
    elif role == "lead":
        t.review_stage = "mentor"
        notify_all(db, workflow.reviewers(db, p.id, "mentor"), "review_waiting", "Work to evaluate", f"“{t.title}” by {t.student.full_name} passed the team lead's check.", link)
        log(db, me, "review", "task", t.id, f"Verified “{t.title}” and sent it to the mentor", p.id, "feedback")
    else:
        t.status, t.review_stage, t.approved_at, t.progress = "approved", None, utcnow(), 100
        notify_all(db, [t.student], "task_approved", "Task approved", f"{me.full_name} approved “{t.title}”.", link)
        log(db, me, "approve", "task", t.id, f"Approved “{t.title}”", p.id, "feedback")
    db.commit()
    db.refresh(t)
    return _task_out(db, me, t)


# --------------------------------------------------------------------------- documents


STAGES = {"leader_review": "leader", "mentor_review": "mentor"}


def _document(db: Session, me: User, document_id: str) -> Document:
    return _own_or_staff(db, me, db.get(Document, document_id), "Document")


def _document_out(db: Session, me: User, d: Document) -> dict:
    return views.document_detail(d, db.get(Project, d.project_id).title, db.get(Deliverable, d.deliverable_id) if d.deliverable_id else None, access.role_in(db, me, d.project_id), workflow.review_as(db, me, d.project_id, STAGES.get(d.status), d.student_id))


def _hand_in(db: Session, me: User, d: Document, note: str, links: list[str]) -> None:
    clean = clean_links(db, me, links)
    if not clean:
        raise fail(422, "Attach a file or add a link")
    version = len(d.versions) + 1
    d.versions.append(DocumentVersion(version=version, note=note, links=clean))
    stage = workflow.first_stage(db, d.project_id, me.id)
    d.status, d.updated_at = f"{stage}_review", utcnow()
    db.flush()
    notify_all(db, workflow.reviewers(db, d.project_id, stage), "review_waiting", "Document to review", f"{me.full_name} submitted “{d.title}” (version {version}).", f"/documents/{d.id}")
    log(db, me, "submit", "document", d.id, f"Submitted “{d.title}”, version {version}", d.project_id)


@router.get("/documents")
def list_documents(project_id: str | None = None, scope: access.Scope = "", db: Session = Db, me: User = Me):
    roles = _roles(db, me, project_id, scope)
    snap = m.load(db, list(roles))
    docs = [d for d in snap.documents if access.sees(roles, scope, me, d.project_id, d.student_id)]
    return [views.document(d, snap.projects[d.project_id].title) for d in sorted(docs, key=lambda d: d.updated_at, reverse=True)]


@router.post("/documents", status_code=201)
def create_document(body: s.DocumentInput, db: Session = Db, me: User = Me):
    p = access.get_editable_project(db, me, body.project_id, "member", "lead")
    if body.period_start and body.period_end and body.period_end < body.period_start:
        raise fail(422, "The reporting period ends before it starts")
    if body.deliverable_id:
        row = db.get(Deliverable, body.deliverable_id)
        if row is None or row.project_id != p.id:
            raise fail(422, "That deliverable is not part of this project")
        if row.approved_at:
            raise fail(409, "That deliverable is already approved.")
    d = Document(
        project_id=p.id, student_id=me.id, title=body.title, kind="deliverable" if body.deliverable_id else body.kind,
        deliverable_id=body.deliverable_id or None, period_start=body.period_start, period_end=body.period_end,
    )  # fmt: skip
    db.add(d)
    _hand_in(db, me, d, body.note, body.links)
    db.commit()
    db.refresh(d)
    return _document_out(db, me, d)


@router.get("/documents/{document_id}")
def get_document(document_id: str, db: Session = Db, me: User = Me):
    return _document_out(db, me, _document(db, me, document_id))


@router.post("/documents/{document_id}/versions", status_code=201)
def new_version(document_id: str, body: s.VersionInput, db: Session = Db, me: User = Me):
    d = _document(db, me, document_id)
    if d.student_id != me.id:
        raise fail(403, "Only its author can send a new version.")
    workflow.check_project_open(db, d.project_id)
    if d.status != "needs_changes":
        raise fail(409, "You can send a new version after a reviewer asks for changes.")
    _hand_in(db, me, d, body.note, body.links)
    db.commit()
    return _document_out(db, me, d)


@router.post("/documents/{document_id}/review")
def review_document(document_id: str, body: s.ReviewInput, db: Session = Db, me: User = Me):
    d = _document(db, me, document_id)
    p = access.get_editable_project(db, me, d.project_id, *access.FULL)
    stage = STAGES.get(d.status)
    role = workflow.review_as(db, me, p.id, stage, d.student_id)
    scores = workflow.check_review(me, role, stage, body.decision, body.text, body.scores)
    db.add(DocumentReview(document_id=d.id, version=len(d.versions), reviewer_id=me.id, stage=workflow.STAGE_OF[role], decision=body.decision, text=body.text, scores=scores))
    d.updated_at = utcnow()
    link = f"/documents/{d.id}"
    if body.decision == "needs_changes":
        d.status = "needs_changes"
        notify_all(db, [d.student], "changes_requested", "Changes requested on a document", f"{me.full_name} asked for changes on “{d.title}”.", link)
        log(db, me, "review", "document", d.id, f"Asked for changes on “{d.title}”", p.id, "feedback")
    elif role == "lead":
        d.status = "mentor_review"
        notify_all(db, workflow.reviewers(db, p.id, "mentor"), "review_waiting", "Document to evaluate", f"“{d.title}” by {d.student.full_name} passed the team lead's check.", link)
        log(db, me, "review", "document", d.id, f"Verified “{d.title}” and sent it to the mentor", p.id, "feedback")
    else:
        d.status = "approved"
        output = db.get(Deliverable, d.deliverable_id) if d.deliverable_id else None
        if output and output.approved_at is None:
            output.approved_at = utcnow()
        notify_all(db, [d.student], "task_approved", "Document approved", f"{me.full_name} approved “{d.title}”.", link)
        log(db, me, "approve", "document", d.id, f"Approved “{d.title}”", p.id, "feedback")
    db.commit()
    db.refresh(d)
    return _document_out(db, me, d)


# --------------------------------------------------------------------------- review queue


def queue(snap: m.Snapshot, me: User, roles: dict[str, str]) -> list[dict]:
    """Everything waiting for this person, oldest first. Admins see every open review."""

    def mine(project_id: str, stage: str | None, author_id: str) -> bool:
        role = roles.get(project_id)
        return role == "admin" or (workflow.STAGE_OF.get(role or "") == stage and author_id != me.id)

    def item(kind: str, row, stage: str, versions: list) -> dict:
        return {
            "type": kind, "id": row.id, "title": row.title, "stage": stage, "version": len(versions), "student": views.person_ref(row.student),
            "projectTitle": snap.projects[row.project_id].title, "submittedAt": views.ts(versions[-1].submitted_at if versions else row.created_at),
        }  # fmt: skip

    out = [item("task", t, t.review_stage, t.submissions) for t in snap.tasks if t.status == "submitted" and mine(t.project_id, t.review_stage, t.student_id)]
    out += [item("document", d, d.status.removesuffix("_review"), d.versions) for d in snap.documents if d.status.endswith("_review") and mine(d.project_id, d.status.removesuffix("_review"), d.student_id)]
    return sorted(out, key=lambda x: x["submittedAt"])


@router.get("/reviews/queue")
def review_queue(scope: access.Scope = "", db: Session = Db, me: User = Me):
    roles = access.managed(db, me, scope)
    return queue(live(m.load(db, list(roles))), me, roles)


def live(snap: m.Snapshot) -> m.Snapshot:
    """The same snapshot without archived projects."""
    keep = {i for i, p in snap.projects.items() if p.archived_at is None}
    return m.Snapshot(
        now=snap.now, projects={i: p for i, p in snap.projects.items() if i in keep}, members=[(a, u) for a, u in snap.members if a.project_id in keep],
        weekly=snap.weekly, **{k: [x for x in getattr(snap, k) if x.project_id in keep] for k in ("tasks", "milestones", "deliverables", "documents", "issues")},
    )  # fmt: skip
