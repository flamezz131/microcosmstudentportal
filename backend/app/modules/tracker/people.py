"""People: accounts, approval, CSV onboarding, student performance and portfolios."""

import re
import secrets
from datetime import date

from fastapi import APIRouter, Depends, Response
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.deps import current_user
from app.core.security import hash_password
from app.models import Achievement, Project, ProjectMember, StoredFile, StudentProfile, User
from app.modules.student.rules import is_open
from app.modules.tracker import access, views, workflow
from app.modules.tracker import metrics as m
from app.modules.tracker import schemas as s
from app.modules.tracker.access import fail
from app.services import files
from app.services.activity import log, notify_all

router = APIRouter(tags=["people"])
Db = Depends(get_db)
Me = Depends(current_user)
EMAIL = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def clean_skills(items: list[str]) -> list[str]:
    return list(dict.fromkeys(x.strip()[:60] for x in items if x.strip()))[:20]


def email_taken(db: Session, email: str) -> bool:
    return db.scalar(select(User.id).where(User.email == email)) is not None


def right_domain(email: str) -> bool:
    domain = get_settings().email_domain
    return not domain or email.lower().endswith(f"@{domain}")


def check_domain(email: str) -> None:
    if not right_domain(email):
        raise fail(422, f"Use the official college email, ending in @{get_settings().email_domain}.")


def check_links(github: str | None, linkedin: str | None) -> None:
    if github and not re.match(r"https?://(www\.)?github\.com/[\w-]+", github, re.I):
        raise fail(422, "The GitHub link must look like https://github.com/your-name")
    if linkedin and not re.match(r"https?://([a-z]+\.)?linkedin\.com/(in|pub)/[^/\s]+", linkedin, re.I):
        raise fail(422, "The LinkedIn link must look like https://www.linkedin.com/in/your-name")


def new_account(db: Session, *, name: str, email: str, role: str, password: str, status: str, roll_number: str = "", department: str = "", year: str = "", skills: list[str] | None = None) -> User:
    u = User(email=email, password_hash=hash_password(password), role=role, full_name=name, status=status, is_active=status == "active")
    db.add(u)
    db.flush()
    db.add(StudentProfile(user_id=u.id, roll_number=roll_number, department=department, year=year, skills=clean_skills(skills or [])))
    db.flush()
    return u


# --------------------------------------------------------------------------- shapes


def _profile(db: Session, u: User) -> StudentProfile:
    return db.get(StudentProfile, u.id) or StudentProfile(user_id=u.id, roll_number="", department="", year="", headline="", bio="", skills=[], interests=[], github="", linkedin="", phone="")


def student_numbers(snap: m.Snapshot, user_id: str, since: date | None = None) -> dict:
    """One student's results inside the projects in `snap`. `since` limits them to a period."""
    mine = [t for t in snap.tasks if t.student_id == user_id]
    docs = [d for d in snap.documents if d.student_id == user_id]
    open_tasks = sum(is_open(t.status) for t in mine)
    overdue = sum(snap.status(t) == "overdue" for t in mine)
    if since:
        mine = [t for t in mine if since <= t.due_date <= snap.now or (t.approved_at and m.local_day(t.approved_at) >= since)]
        docs = [d for d in docs if m.local_day(d.updated_at) >= since]
    weeks = m.reporting_weeks(snap, [mem for mem, u in snap.members if u.id == user_id and mem.team_role != "mentor"], since)
    return {
        "tasks": len(mine), "approvedTasks": sum(t.status == "approved" for t in mine), "openTasks": open_tasks, "overdueTasks": overdue, "workload": m.workload(open_tasks),
        "completion": m.completion(mine), "onTime": m.on_time(mine, snap.now), "reporting": m.reporting([w for w in snap.weekly if w.student_id == user_id], weeks),
        "technical": m.technical_score(mine, docs), "revisions": m.revision_rate(mine, docs),
        "hours": sum(w.hours for w in snap.weekly if w.student_id == user_id and (since is None or w.week_start >= m.monday(since))),
    }  # fmt: skip


def mentor_numbers(snap: m.Snapshot, user_id: str) -> dict:
    """How a mentor is doing: who they guide, what waits for them and what they have done."""
    ids = {mem.project_id for mem, u in snap.members if u.id == user_id and mem.guides}
    done = [r for t in snap.tasks for r in t.reviews if r.mentor_id == user_id and r.stage == "mentor"] + [r for d in snap.documents for r in d.reviews if r.reviewer_id == user_id and r.stage == "mentor"]
    return {
        "projects": len(ids), "students": len({u.id for mem, u in snap.members if mem.project_id in ids and mem.team_role != "mentor" and u.id != user_id}),
        "waiting": sum(t.project_id in ids and t.review_stage == "mentor" for t in snap.tasks) + sum(d.project_id in ids and d.status == "mentor_review" for d in snap.documents),
        "reviewed": len(done), "assigned": sum(t.assigned_by == user_id and t.project_id in ids for t in snap.tasks),
    }  # fmt: skip


def designation(u: User, team_roles: set[str]) -> str:
    """What the portal calls someone: the highest of the roles they hold."""
    if u.role != "student":
        return {"mentor": "staff_mentor"}.get(u.role, u.role)
    return "student_mentor" if "mentor" in team_roles else "team_lead" if "lead" in team_roles else "student"


def person_row(db: Session, snap: m.Snapshot, u: User) -> dict:
    p = _profile(db, u)
    mine = [mem for mem, x in snap.members if x.id == u.id]
    live = {mem.project_id for mem in mine if snap.projects[mem.project_id].archived_at is None and snap.projects[mem.project_id].status != "Completed"}
    running = {role for mem in mine if mem.project_id in live for role in (mem.team_role, "mentor" if mem.guides else mem.team_role)}
    out = {
        **views.person_ref(u), "designation": designation(u, running), "email": u.email, "status": u.status, "createdAt": views.ts(u.created_at),
        "rollNumber": p.roll_number, "department": p.department, "year": p.year, "skills": list(p.skills or []), "photoId": p.photo_file_id, "github": p.github, "linkedin": p.linkedin, "phone": p.phone, "headline": p.headline,
        "projects": [{"id": mem.project_id, "title": snap.projects[mem.project_id].title, "teamRole": mem.team_role, "isMentor": mem.is_mentor, "memberRole": mem.member_role, "running": mem.project_id in live} for mem in mine],
    }  # fmt: skip
    if u.role == "student":
        out["numbers"] = student_numbers(snap, u.id)
    if any(mem.guides for mem in mine):
        out["mentoring"] = mentor_numbers(snap, u.id)
    return out


def portfolio(db: Session, snap: m.Snapshot, u: User) -> dict:
    """Only work that a mentor approved."""
    projects = []
    for mem, x in snap.members:
        if x.id != u.id or mem.team_role == "mentor":
            continue
        p = snap.projects[mem.project_id]
        tasks = [t for t in snap.tasks if t.student_id == u.id and t.project_id == p.id and t.status == "approved"]
        docs = [d for d in snap.documents if d.student_id == u.id and d.project_id == p.id and d.status == "approved"]
        projects.append({
            "id": p.id, "title": p.title, "summary": p.summary, "role": mem.member_role, "status": "Archived" if p.archived_at else p.status, "repoUrl": p.repo_url, "finalEvaluation": p.final_evaluation,
            "tasks": [{"id": t.id, "title": t.title, "approvedAt": views.ts(t.approved_at)} for t in tasks],
            "documents": [{"id": d.id, "title": d.title, "approvedAt": views.ts(d.updated_at)} for d in docs],
            "technical": m.technical_score(tasks, docs),
        })  # fmt: skip
    prof = _profile(db, u)
    awards = db.scalars(select(Achievement).where(Achievement.student_id == u.id).order_by(Achievement.awarded_at.desc()))
    return {
        **views.person_ref(u), "headline": prof.headline, "bio": prof.bio, "department": prof.department, "year": prof.year, "skills": list(prof.skills or []),
        "github": prof.github, "linkedin": prof.linkedin, "photoId": prof.photo_file_id, "projects": projects,
        "achievements": [{"id": a.id, "title": a.title, "kind": a.kind, "description": a.description, "awardedAt": a.awarded_at} for a in awards],
    }  # fmt: skip


def student_detail(db: Session, viewer: User, u: User) -> dict:
    """A lead or mentor sees this student only inside the projects they share."""
    theirs = set(db.scalars(select(ProjectMember.project_id).where(ProjectMember.user_id == u.id)))
    scope = theirs if viewer.id == u.id else theirs & {pid for pid, role in access.project_roles(db, viewer).items() if role in access.FULL}
    snap = m.load(db, list(scope))
    row = person_row(db, snap, u)  # before other people's work is dropped: mentor figures need it
    for key in ("tasks", "documents"):  # teammates' work is not part of this page
        setattr(snap, key, [x for x in getattr(snap, key) if x.student_id == u.id])
    prof = _profile(db, u)
    by_project = []
    for mem, x in snap.members:
        if x.id == u.id and mem.team_role != "mentor":
            one = m.Snapshot(now=snap.now, projects=snap.projects, members=[(a, b) for a, b in snap.members if a.project_id == mem.project_id], tasks=[t for t in snap.tasks if t.project_id == mem.project_id],
                             documents=[d for d in snap.documents if d.project_id == mem.project_id], weekly=[w for w in snap.weekly if w.project_id in (mem.project_id, None)])  # fmt: skip
            by_project.append({"id": mem.project_id, "title": snap.projects[mem.project_id].title, "memberRole": mem.member_role, **student_numbers(one, u.id)})
    return {
        **row, "headline": prof.headline, "bio": prof.bio, "interests": list(prof.interests or []), "github": prof.github, "linkedin": prof.linkedin, "phone": prof.phone,
        "byProject": by_project,
        "trend": m.weekly_trend(snap),
        "taskList": [views.task(snap, t) for t in sorted(snap.tasks, key=lambda t: t.due_date, reverse=True)],
        "documents": [views.document(d, snap.projects[d.project_id].title) for d in snap.documents],
        "weekly": [views.weekly(w) for w in sorted(snap.weekly, key=lambda w: w.week_start, reverse=True) if w.student_id == u.id and (w.project_id is None or w.project_id in scope)][:12],
    }  # fmt: skip


# --------------------------------------------------------------------------- reading


@router.get("/me")
def who_am_i(db: Session = Db, me: User = Me):
    """The signed-in person and the running projects they lead, mentor and work in."""
    rows = db.execute(
        select(ProjectMember, Project.title)
        .join(Project, Project.id == ProjectMember.project_id)
        .where(ProjectMember.user_id == me.id, Project.archived_at.is_(None), Project.status != "Completed")
        .order_by(Project.title)
    ).all()
    return {
        **views.person_ref(me), "role": "mentor" if me.role == "admin" and me.portal == "mentor" else me.role,
        "designation": "staff_mentor" if me.role != "student" and me.portal == "mentor" else designation(me, {r for mem, _ in rows for r in (mem.team_role, "mentor" if mem.guides else mem.team_role)}), "portal": me.portal,
        "leads": [{"id": mem.project_id, "title": t} for mem, t in rows if mem.team_role == "lead"],
        "mentors": [{"id": mem.project_id, "title": t} for mem, t in rows if mem.guides],
        "works": [{"id": mem.project_id, "title": t} for mem, t in rows if mem.team_role == "member"],
    }  # fmt: skip


@router.get("/people")
def list_people(project_id: str | None = None, scope: access.Scope = "", db: Session = Db, me: User = Me):
    """With `project_id`: only that project's team, and only their results in it."""
    roles = access.managed(db, me, scope)
    if project_id is not None and project_id not in roles:
        raise fail(404, "Project not found")
    snap = m.load(db, [project_id] if project_id else list(roles))
    ids = {u.id for _, u in snap.members} if project_id else access.visible_people_ids(db, me, scope)
    return [person_row(db, snap, u) for u in db.scalars(select(User).where(User.id.in_(ids)).order_by(User.full_name))]


@router.get("/people/available")
def available_students(db: Session = Db, me: User = Me):
    """Every active student with skills and workload, for people who build teams."""
    access.require_admin(me)
    snap = m.load(db, list(db.scalars(select(Project.id).where(Project.archived_at.is_(None)))))
    out = []
    for u in db.scalars(select(User).where(User.role == "student", User.is_active).order_by(User.full_name)):
        p = _profile(db, u)
        n = student_numbers(snap, u.id)
        out.append({**views.person_ref(u), "department": p.department, "year": p.year, "skills": list(p.skills or []), "openTasks": n["openTasks"], "workload": n["workload"], "projectIds": [a.project_id for a, b in snap.members if b.id == u.id]})
    return out


@router.get("/people/{person_id}")
def get_person(person_id: str, db: Session = Db, me: User = Me):
    u = access.get_person(db, me, person_id)
    if u.role != "student":
        return person_row(db, m.load(db, list(access.project_roles(db, me))), u)
    return student_detail(db, me, u)


@router.get("/people/{person_id}/portfolio")
def get_portfolio(person_id: str, db: Session = Db, me: User = Me):
    u = access.get_person(db, me, person_id)
    if u.role != "student":
        raise fail(404, "Person not found")
    ids = list(db.scalars(select(ProjectMember.project_id).where(ProjectMember.user_id == u.id)))
    return portfolio(db, m.load(db, ids), u)


@router.get("/people/{person_id}/photo")
def get_photo(person_id: str, db: Session = Db, me: User = Me):
    u = access.get_person(db, me, person_id)
    prof = db.get(StudentProfile, u.id)
    row = db.get(StoredFile, prof.photo_file_id) if prof and prof.photo_file_id else None
    path = files.upload_root() / row.storage_name if row else None
    if row is None or not path.is_file():
        raise fail(404, "No photo")
    return FileResponse(path, media_type=row.content_type, headers={"X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=300"})


# --------------------------------------------------------------------------- changing


@router.put("/me/photo", status_code=204)
def set_photo(body: s.PhotoInput, db: Session = Db, me: User = Me):
    """Use an image the student already uploaded as their profile photo, or remove it."""
    if me.role != "student":
        raise fail(403, "Your role cannot do this.")
    if body.file_id:
        row = db.get(StoredFile, body.file_id)
        if row is None or row.owner_id != me.id:
            raise fail(404, "File not found")
        if not row.content_type.startswith("image/"):
            raise fail(422, "Choose a PNG, JPG or WebP image")
    prof = db.get(StudentProfile, me.id)
    if prof is None:
        prof = StudentProfile(user_id=me.id)
        db.add(prof)
    prof.photo_file_id = body.file_id
    db.commit()
    return Response(status_code=204)


@router.post("/people", status_code=201)
def create_person(body: s.PersonInput, db: Session = Db, me: User = Me):
    """An account that works straight away. The temporary password is shown once."""
    access.require_admin(me)
    check_domain(body.email)
    if email_taken(db, body.email):
        raise fail(409, "An account with this email already exists.")
    password = secrets.token_urlsafe(9)
    u = new_account(db, name=body.name, email=body.email, role=body.role, password=password, status="active", roll_number=body.roll_number, department=body.department, year=body.year, skills=body.skills)
    log(db, me, "create", "account", u.id, f"Created the account of {u.full_name} ({'staff mentor' if u.role == 'mentor' else u.role})")
    db.commit()
    return {"person": person_row(db, m.Snapshot(now=date.today()), u), "temporaryPassword": password}


@router.post("/people/import")
def import_students(body: s.ImportInput, db: Session = Db, me: User = Me):
    access.require_admin(me)
    results = []
    for n, r in enumerate(body.rows, start=1):
        name, email = " ".join(r.name.split()), r.email.strip().lower()
        problem = None
        if not 2 <= len(name) <= 160:
            problem = "Name is missing or too long"
        elif not EMAIL.match(email) or len(email) > 255:
            problem = "Email is not valid"
        elif not right_domain(email):
            problem = f"Use a @{get_settings().email_domain} email"
        elif email_taken(db, email):
            problem = "An account with this email already exists"
        if problem:
            results.append({"row": n, "name": name, "email": email, "created": False, "message": problem, "temporaryPassword": None})
            continue
        password = secrets.token_urlsafe(9)
        new_account(db, name=name, email=email, role="student", password=password, status="active", roll_number=r.roll_number.strip()[:40], department=r.department.strip()[:120], year=r.year.strip()[:40], skills=re.split(r"[;|]", r.skills))
        results.append({"row": n, "name": name, "email": email, "created": True, "message": "Created", "temporaryPassword": password})
    made = sum(r["created"] for r in results)
    if made:
        log(db, me, "import", "account", "-", f"Imported {made} student account{'s' if made != 1 else ''} from CSV")
    db.commit()
    return results


def _manageable(db: Session, me: User, person_id: str) -> User:
    access.require_admin(me)
    u = access.get_person(db, me, person_id)
    return u


@router.patch("/people/{person_id}")
def edit_person(person_id: str, body: s.PersonChange, db: Session = Db, me: User = Me):
    u = _manageable(db, me, person_id)
    changes = {k: v for k, v in body.model_dump(exclude_unset=True).items() if v is not None}
    if "email" in changes and changes["email"] != u.email:
        check_domain(changes["email"])
        if email_taken(db, changes["email"]):
            raise fail(409, "An account with this email already exists.")
        u.email = changes["email"]
    changes.pop("email", None)
    check_links(changes.get("github"), changes.get("linkedin"))
    if "name" in changes:
        u.full_name = changes.pop("name")
    prof = db.get(StudentProfile, u.id)
    if prof is None:
        prof = StudentProfile(user_id=u.id)
        db.add(prof)
    if "skills" in changes:
        changes["skills"] = clean_skills(changes["skills"])
    for k, v in changes.items():
        setattr(prof, k, v)
    log(db, me, "update", "account", u.id, f"Updated the account of {u.full_name}")
    db.commit()
    return person_row(db, m.load(db, list(access.project_roles(db, me))), u)


@router.post("/people/{person_id}/password")
def new_password(person_id: str, db: Session = Db, me: User = Me):
    """A new temporary password, shown once. Used until college sign-in is connected."""
    u = _manageable(db, me, person_id)
    password = secrets.token_urlsafe(9)
    u.password_hash = hash_password(password)
    log(db, me, "update", "account", u.id, f"Gave {u.full_name} a new temporary password")
    db.commit()
    return {"person": person_row(db, m.load(db, list(access.project_roles(db, me))), u), "temporaryPassword": password}


@router.post("/people/{person_id}/status")
def set_status(person_id: str, body: s.AccountStatusInput, db: Session = Db, me: User = Me):
    """Approve a pending account, deactivate one, or switch it back on."""
    u = _manageable(db, me, person_id)
    if u.id == me.id:
        raise fail(409, "You cannot change the status of your own account.")
    if u.status == body.status:
        raise fail(409, f"This account is already {body.status}.")
    before, u.status, u.is_active = u.status, body.status, body.status == "active"
    if body.status == "active":
        if before == "pending":
            notify_all(db, [u], "project_update", "Welcome to Microcosm", "Your account is approved. Complete your profile to get started.", "/profile")
    else:
        db.flush()
        for pid in db.scalars(select(ProjectMember.project_id).where(ProjectMember.user_id == u.id)).all():
            workflow.release_leader_stage(db, pid)
    verb = "Deactivated" if body.status == "deactivated" else "Approved" if before == "pending" else "Reactivated"
    log(db, me, verb.lower(), "account", u.id, f"{verb} the account of {u.full_name}")
    db.commit()
    return person_row(db, m.load(db, list(access.project_roles(db, me))), u)
