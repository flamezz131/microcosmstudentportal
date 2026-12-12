"""Projects: create, plan, team, weekly tracking, completion and archive."""

import re
import unicodedata
from datetime import date, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import current_user
from app.models import AuditLog, Deliverable, Document, Milestone, ProgressEntry, Project, ProjectMember, StudentProfile, Task, User, WeeklyFeedback, WeeklyPlan, utcnow
from app.modules.tracker import access, views, workflow
from app.modules.tracker import metrics as m
from app.modules.tracker import schemas as s
from app.modules.tracker.access import fail
from app.services.activity import log, notify_all

router = APIRouter(tags=["projects"])
Db = Depends(get_db)
Me = Depends(current_user)
PLANNERS = access.PLANNERS


def _slug(db: Session, title: str) -> str:
    plain = unicodedata.normalize("NFKD", title).encode("ascii", "ignore").decode().lower()
    base = re.sub(r"[^a-z0-9]+", "-", plain).strip("-")[:60] or "project"
    slug, n = base, 2
    while db.get(Project, slug) is not None:
        slug, n = f"{base}-{n}", n + 1
    return slug


def _check_dates(start: date, end: date | None) -> None:
    if end is not None and end < start:
        raise fail(422, "The end date is before the start date")


def _team_roles(snap: m.Snapshot, me: User) -> set[str]:
    return {mem.team_role for mem, u in snap.members if u.id == me.id}


def _links(db: Session, u: User) -> dict:
    prof = db.get(StudentProfile, u.id)
    return {"github": prof.github if prof else "", "linkedin": prof.linkedin if prof else ""}


def detail(db: Session, me: User, p: Project) -> dict:
    snap = m.load(db, [p.id])
    role = access.role_in(db, me, p.id)
    full = role in access.FULL
    tasks = [t for t in snap.tasks if full or t.student_id == me.id]
    plan = db.scalar(select(WeeklyPlan).where(WeeklyPlan.project_id == p.id, WeeklyPlan.week_start == m.monday(snap.now)))
    return {
        **views.project_row(snap, p, role),
        "description": p.description, "objectives": list(p.objectives or []), "repoUrl": p.repo_url, "finalEvaluation": p.final_evaluation,
        "completedAt": views.ts(p.completed_at), "archivedAt": views.ts(p.archived_at),
        "lifecycle": list(m.LIFECYCLE),
        "works": bool({"member", "lead"} & _team_roles(snap, me)), "team": [views.member(snap, mem, u, full) | _links(db, u) for mem, u in snap.members],
        "milestoneList": [views.milestone(snap, x) for x in sorted(snap.milestones, key=lambda x: x.due_date)],
        "deliverableList": [views.deliverable(snap, d) for d in sorted(snap.deliverables, key=lambda d: d.due_date)],
        "taskList": [views.task(snap, t) for t in sorted(tasks, key=lambda t: t.due_date)],
        "thisWeek": {"objectives": list(plan.objectives or []), "expectedOutcome": plan.expected_outcome} if plan else None,
    }  # fmt: skip


@router.get("/projects")
def list_projects(scope: access.Scope = "", db: Session = Db, me: User = Me):
    roles = access.project_roles(db, me, scope)
    snap = m.load(db, list(roles))
    return [views.project_row(snap, p, roles[p.id]) for p in snap.projects.values()]


@router.post("/projects", status_code=201)
def create_project(body: s.ProjectInput, db: Session = Db, me: User = Me):
    access.require_admin(me)
    _check_dates(body.start_date, body.end_date)
    values = {**body.model_dump(), "objectives": [x for x in body.objectives if x]}
    p = Project(id=_slug(db, body.title), status="Planning" if body.start_date > date.today() else "Active", **values)
    db.add(p)
    log(db, me, "create", "project", p.id, f"Created the project “{p.title}”", p.id)
    db.commit()
    return detail(db, me, p)


@router.post("/projects/start")
def start_planned(body: s.StartInput, db: Session = Db, me: User = Me):
    """Start the semester: every planned project becomes active with these dates."""
    access.require_admin(me)
    _check_dates(body.start_date, body.end_date)
    rows = list(db.scalars(select(Project).where(Project.status == "Planning", Project.archived_at.is_(None))))
    if not rows:
        raise fail(409, "There are no planned projects to start.")
    for p in rows:
        p.status, p.start_date, p.end_date = "Active", body.start_date, body.end_date or p.end_date
        notify_all(db, access.members(db, p.id), "project_update", "Project started", f"“{p.title}” runs from {p.start_date:%d %b}.", f"/projects/{p.id}")
        log(db, me, "update", "project", p.id, f"Started the project “{p.title}”", p.id)
    db.commit()
    return {"started": len(rows)}


@router.get("/projects/{project_id}")
def get_project(project_id: str, db: Session = Db, me: User = Me):
    return detail(db, me, access.get_project(db, me, project_id))


@router.patch("/projects/{project_id}")
def edit_project(project_id: str, body: s.ProjectChange, db: Session = Db, me: User = Me):
    p = access.get_editable_project(db, me, project_id, *PLANNERS)
    changes = {k: v for k, v in body.model_dump(exclude_unset=True).items() if v is not None or k == "end_date"}
    if not access.is_admin(me) and set(changes) - {"repo_url"}:
        raise fail(403, "Only an admin can change the project's details. You can set the repository link.")
    if "objectives" in changes:
        changes["objectives"] = [x for x in changes["objectives"] if x]
    if "status" in changes and p.status == "Completed":  # reopened
        p.completed_at, p.final_evaluation = None, ""
    _check_dates(changes.get("start_date", p.start_date), changes.get("end_date", p.end_date))
    for k, v in changes.items():
        setattr(p, k, v)
    log(db, me, "update", "project", p.id, f"Updated the project “{p.title}”", p.id)
    db.commit()
    return detail(db, me, p)


@router.post("/projects/{project_id}/complete")
def complete_project(project_id: str, body: s.CompleteInput, db: Session = Db, me: User = Me):
    p = access.get_editable_project(db, me, project_id, "admin")
    snap = m.load(db, [p.id])
    unfinished = sum(t.status != "approved" for t in snap.tasks) + sum(d.approved_at is None for d in snap.deliverables)
    if unfinished:
        raise fail(409, f"Tasks and deliverables still waiting for approval: {unfinished}. Finish or remove them first.")
    p.status, p.final_evaluation, p.completed_at = "Completed", body.final_evaluation, utcnow()
    log(db, me, "complete", "project", p.id, f"Completed the project “{p.title}”", p.id)
    notify_all(db, access.members(db, p.id), "project_update", "Project completed", f"“{p.title}” is complete.", f"/projects/{p.id}", skip=me)
    db.commit()
    return detail(db, me, p)


@router.post("/projects/{project_id}/archive")
def archive_project(project_id: str, body: s.ArchiveInput, db: Session = Db, me: User = Me):
    access.require_admin(me)
    p = access.get_project(db, me, project_id)
    p.archived_at = utcnow() if body.archived else None
    log(db, me, "archive" if body.archived else "restore", "project", p.id, f"{'Archived' if body.archived else 'Restored'} the project “{p.title}”", p.id)
    db.commit()
    return detail(db, me, p)


# --------------------------------------------------------------------------- team


ROLE_WORDS = {"member": "a member of", "lead": "the team lead of", "mentor": "a mentor of"}


@router.post("/projects/{project_id}/members", status_code=201)
def set_member(project_id: str, body: s.MemberInput, db: Session = Db, me: User = Me):
    """
    Add someone to the team, or change their role in it. Admins decide everything. The project's staff
    mentor can promote a member to team lead, or make the lead a member again.
    A project has one lead: promoting someone turns the old lead into a member.
    """
    p = access.get_editable_project(db, me, project_id, "admin", "mentor")
    person = db.get(User, body.user_id)
    if person is None or person.status == "deactivated":
        raise fail(404, "Person not found")
    row = db.get(ProjectMember, (p.id, person.id))
    if not access.is_admin(me):
        if me.role == "student":
            raise fail(403, "The staff mentor or an admin chooses the team lead.")
        if row is None or "mentor" in (row.team_role, body.team_role) or body.is_mentor is not None:
            raise fail(403, "A mentor can only choose the team lead among the project's members. Ask an admin for other changes.")
    if person.role != "student" and body.team_role != "mentor":
        raise fail(422, "Staff can only join a project as its mentor.")
    if row is not None and row.team_role != "mentor" and body.team_role == "mentor" and _open_task(db, p.id, person.id):
        raise fail(409, f"{person.full_name} still has unfinished tasks here, so they cannot stop being a member yet.")

    changed = row is None or row.team_role != body.team_role
    if changed and body.team_role == "lead":
        for old in db.scalars(select(ProjectMember).where(ProjectMember.project_id == p.id, ProjectMember.team_role == "lead", ProjectMember.user_id != person.id)):
            old.team_role = "member"
            old.member_role = "Member" if old.member_role.lower() in ("lead", "team lead") else old.member_role
            log(db, me, "assign", "project", p.id, f"{old.user.full_name} is no longer the team lead of “{p.title}”", p.id)
            notify_all(db, [old.user], "project_update", "Your project role", f"{person.full_name} now leads “{p.title}”. You are a member.", f"/projects/{p.id}", skip=me)
    if row is None:
        row = ProjectMember(project_id=p.id, user_id=person.id, team_role=body.team_role, member_role=body.member_role or body.team_role.capitalize(), is_mentor=False)
        db.add(row)
    # A plain label ("Member") follows the role; a described one ("Data collection") stays.
    plain = row.member_role.lower() in ("", "member", "lead", "team lead", "mentor")
    row.member_role = body.member_role or ({"member": "Member", "lead": "Team lead", "mentor": "Mentor"}[body.team_role] if plain else row.member_role)
    row.team_role = body.team_role
    if changed:
        log(db, me, "assign", "project", p.id, f"Made {person.full_name} {ROLE_WORDS[body.team_role]} “{p.title}”", p.id)
        notify_all(db, [person], "project_update", "Your project role", f"You are now {ROLE_WORDS[body.team_role]} “{p.title}”.", f"/projects/{p.id}" if body.team_role != "mentor" or person.role != "student" else None, skip=me)
    mentors = row.is_mentor if body.is_mentor is None else body.is_mentor
    mentors = mentors and body.team_role != "mentor"  # someone who is only a mentor needs no extra mark
    if mentors != row.is_mentor:
        row.is_mentor = mentors
        log(db, me, "assign", "project", p.id, f"{person.full_name} is {'now' if mentors else 'no longer'} a student mentor of “{p.title}”", p.id)
        if mentors:
            notify_all(db, [person], "project_update", "Your project role", f"You are now also a student mentor of “{p.title}”.", None)
    access.sync_mentor_assignments(db, p.id)
    workflow.release_leader_stage(db, p.id)
    db.commit()
    return detail(db, me, p)


def _open_task(db: Session, project_id: str, user_id: str) -> bool:
    return db.scalar(select(Task.id).where(Task.project_id == project_id, Task.student_id == user_id, Task.status != "approved").limit(1)) is not None


@router.delete("/projects/{project_id}/members/{user_id}")
def remove_member(project_id: str, user_id: str, db: Session = Db, me: User = Me):
    p = access.get_editable_project(db, me, project_id, "admin")
    row = db.get(ProjectMember, (p.id, user_id))
    if row is None:
        raise fail(404, "Person not found")
    if _open_task(db, p.id, user_id):
        raise fail(409, f"{row.user.full_name} still has unfinished tasks here. Finish or delete them first.")
    log(db, me, "unassign", "project", p.id, f"Removed {row.user.full_name} from “{p.title}”", p.id)
    db.delete(row)
    access.sync_mentor_assignments(db, p.id)
    workflow.release_leader_stage(db, p.id)
    db.commit()
    return detail(db, me, p)


# --------------------------------------------------------------------------- milestones and deliverables


def _child(db: Session, model, project_id: str, row_id: str, label: str):
    row = db.get(model, row_id)
    if row is None or row.project_id != project_id:
        raise fail(404, f"{label} not found")
    return row


@router.post("/projects/{project_id}/milestones", status_code=201)
def add_milestone(project_id: str, body: s.MilestoneInput, db: Session = Db, me: User = Me):
    p = access.get_editable_project(db, me, project_id, *PLANNERS)
    db.add(Milestone(project_id=p.id, **body.model_dump()))
    log(db, me, "create", "milestone", p.id, f"Added the milestone “{body.title}”", p.id)
    db.commit()
    return detail(db, me, p)


@router.put("/projects/{project_id}/milestones/{row_id}")
def edit_milestone(project_id: str, row_id: str, body: s.MilestoneInput, db: Session = Db, me: User = Me):
    p = access.get_editable_project(db, me, project_id, *PLANNERS)
    row = _child(db, Milestone, p.id, row_id, "Milestone")
    row.title, row.due_date = body.title, body.due_date
    log(db, me, "update", "milestone", row.id, f"Updated the milestone “{row.title}”", p.id)
    db.commit()
    return detail(db, me, p)


@router.delete("/projects/{project_id}/milestones/{row_id}")
def delete_milestone(project_id: str, row_id: str, db: Session = Db, me: User = Me):
    p = access.get_editable_project(db, me, project_id, *PLANNERS)
    row = _child(db, Milestone, p.id, row_id, "Milestone")
    for t in db.scalars(select(Task).where(Task.milestone_id == row.id)):
        t.milestone_id = None
    log(db, me, "delete", "milestone", row.id, f"Deleted the milestone “{row.title}”", p.id)
    db.flush()
    db.delete(row)
    db.commit()
    return detail(db, me, p)


@router.post("/projects/{project_id}/deliverables", status_code=201)
def add_deliverable(project_id: str, body: s.DeliverableInput, db: Session = Db, me: User = Me):
    p = access.get_editable_project(db, me, project_id, *PLANNERS)
    db.add(Deliverable(project_id=p.id, **body.model_dump()))
    log(db, me, "create", "deliverable", p.id, f"Added the deliverable “{body.title}”", p.id)
    db.commit()
    return detail(db, me, p)


@router.put("/projects/{project_id}/deliverables/{row_id}")
def edit_deliverable(project_id: str, row_id: str, body: s.DeliverableInput, db: Session = Db, me: User = Me):
    p = access.get_editable_project(db, me, project_id, *PLANNERS)
    row = _child(db, Deliverable, p.id, row_id, "Deliverable")
    row.title, row.description, row.due_date = body.title, body.description, body.due_date
    log(db, me, "update", "deliverable", row.id, f"Updated the deliverable “{row.title}”", p.id)
    db.commit()
    return detail(db, me, p)


@router.delete("/projects/{project_id}/deliverables/{row_id}")
def delete_deliverable(project_id: str, row_id: str, db: Session = Db, me: User = Me):
    p = access.get_editable_project(db, me, project_id, *PLANNERS)
    row = _child(db, Deliverable, p.id, row_id, "Deliverable")
    if row.approved_at:
        raise fail(409, "An approved deliverable cannot be deleted.")
    for d in db.scalars(select(Document).where(Document.deliverable_id == row.id)):
        d.deliverable_id = None
    log(db, me, "delete", "deliverable", row.id, f"Deleted the deliverable “{row.title}”", p.id)
    db.flush()
    db.delete(row)
    db.commit()
    return detail(db, me, p)


# --------------------------------------------------------------------------- weekly tracking


@router.get("/projects/{project_id}/weeks/{week}")
def get_week(project_id: str, week: date, db: Session = Db, me: User = Me):
    p = access.get_project(db, me, project_id)
    start = m.monday(week)
    end = start + timedelta(days=6)
    snap = m.load(db, [p.id])
    mine = access.role_in(db, me, p.id) not in access.FULL
    plan = db.scalar(select(WeeklyPlan).where(WeeklyPlan.project_id == p.id, WeeklyPlan.week_start == start))
    entries = [w for w in snap.weekly if w.project_id == p.id and w.week_start == start and (not mine or w.student_id == me.id)]

    def in_week(t: Task) -> bool:
        return start <= t.due_date <= end or (t.approved_at is not None and start <= m.local_day(t.approved_at) <= end)

    tasks = [t for t in snap.tasks if in_week(t) and (not mine or t.student_id == me.id)]
    sent = {w.student_id for w in entries}
    missing = [] if mine or start > m.monday(snap.now) else [views.person_ref(u) for u in snap.students(p.id).values() if u.is_active and u.id not in sent]
    return {
        "weekStart": start, "weekEnd": end,
        "plan": {"objectives": list(plan.objectives or []), "expectedOutcome": plan.expected_outcome} if plan else None,
        "tasks": [views.task(snap, t) for t in sorted(tasks, key=lambda t: t.due_date)],
        "deliverables": [views.deliverable(snap, d) for d in snap.deliverables if start <= d.due_date <= end],
        "updates": [views.weekly(w) for w in entries],
        "missing": missing,
    }  # fmt: skip


@router.put("/projects/{project_id}/weeks")
def save_week(project_id: str, body: s.WeeklyPlanInput, db: Session = Db, me: User = Me):
    p = access.get_editable_project(db, me, project_id, *PLANNERS)
    start = m.monday(body.week_start)
    objectives = [x for x in body.objectives if x]
    if not objectives:
        raise fail(422, "Add at least one objective for the week")
    plan = db.scalar(select(WeeklyPlan).where(WeeklyPlan.project_id == p.id, WeeklyPlan.week_start == start))
    if plan is None:
        plan = WeeklyPlan(project_id=p.id, week_start=start)
        db.add(plan)
        notify_all(db, access.team(db, p.id), "project_update", "New weekly plan", f"The plan for the week of {start:%d %b} is ready in “{p.title}”.", f"/projects/{p.id}?tab=weekly")
    plan.objectives, plan.expected_outcome, plan.updated_by = objectives, body.expected_outcome, me.id
    log(db, me, "plan", "week", p.id, f"Planned the week of {start:%d %b}", p.id)
    db.commit()
    return get_week(project_id, start, db, me)


@router.post("/weekly-updates/{entry_id}/feedback", status_code=201)
def weekly_feedback(entry_id: str, body: s.FeedbackInput, db: Session = Db, me: User = Me):
    row = db.get(ProgressEntry, entry_id)
    if row is None or row.project_id is None:
        raise fail(404, "Update not found")
    p = access.get_editable_project(db, me, row.project_id, *access.FULL)
    db.add(WeeklyFeedback(entry_id=row.id, author_id=me.id, text=body.text))
    log(db, me, "feedback", "progress", row.id, f"Gave feedback on {row.student.full_name}'s weekly update", p.id, "feedback")
    notify_all(db, [row.student], "feedback_received", "Feedback on your weekly update", body.text[:200], "/progress")
    db.commit()
    db.refresh(row)
    return views.weekly(row)


@router.get("/projects/{project_id}/activity")
def project_activity(project_id: str, db: Session = Db, me: User = Me):
    access.get_project(db, me, project_id)
    full = access.role_in(db, me, project_id) in access.FULL
    q = select(AuditLog, User).join(User, User.id == AuditLog.actor_id).where(AuditLog.project_id == project_id)
    if not full:  # work given to other students stays private
        shared = AuditLog.entity.in_(("project", "milestone", "deliverable", "week", "meeting", "project_report"))
        q = q.where(shared | (AuditLog.actor_id == me.id))
    return [{"id": a.id, "actor": u.full_name, "text": a.detail, "at": views.ts(a.created_at)} for a, u in db.execute(q.order_by(AuditLog.created_at.desc()).limit(60))]
