"""
Who may see and change what. Rights come from a person's role in each project:

- admin:  every project (an account role, not a project role)
- mentor: the projects they mentor. Staff mentors, and students who mentor a project ("student mentors")
- lead:   the projects they lead: they see the whole team's work
- member: the project, but only their own tasks, documents and updates

Mentor rights count only for someone signed in through the mentor portal.
A student mentor usually also leads the project, so one person can hold two roles in it.
A project outside someone's scope answers 404, the same as one that does not exist.
"""

from typing import Literal

from fastapi import HTTPException
from sqlalchemy import false, or_, select
from sqlalchemy.orm import Session

from app.models import MentorAssignment, Project, ProjectMember, User

Scope = Literal["", "mentor", "lead", "mine"]
FULL = ("admin", "mentor", "lead")  # roles that see the whole team's work
PLANNERS = FULL  # and may plan it: weekly plans, milestones, deliverables and tasks
# The same test as ProjectMember.guides, for queries.
GUIDES = or_(ProjectMember.team_role == "mentor", ProjectMember.is_mentor)


def fail(status: int, message: str) -> HTTPException:
    return HTTPException(status_code=status, detail=message)


def may_enter(db: Session, user: User, portal: str) -> bool:
    """Everyone uses the portal of their account. The mentor portal also admits students and admins who mentor a running project."""
    if portal == "mentor" and user.role != "mentor":
        mentoring = (
            select(ProjectMember.user_id)
            .join(Project, Project.id == ProjectMember.project_id)
            .where(ProjectMember.user_id == user.id, GUIDES, Project.archived_at.is_(None), Project.status != "Completed")
        )
        return db.scalar(mentoring.limit(1)) is not None
    return user.role == portal


def is_admin(user: User) -> bool:
    """Admin rights count only in the admin portal. In the mentor portal an admin is a mentor like any other."""
    return user.role == "admin" and user.portal == "admin"


def require_admin(user: User) -> None:
    if not is_admin(user):
        raise fail(403, "Your role cannot do this.")


def _held(user: User, team_role: str, is_mentor: bool) -> set[str]:
    """The roles one membership gives in the portal this person is signed in to."""
    roles = {team_role} if team_role != "mentor" else set()
    if user.portal == "mentor" and (team_role == "mentor" or is_mentor):
        roles.add("mentor")
    return roles


def _top(roles: set[str]) -> str | None:
    return next((r for r in ("admin", "mentor", "lead", "member") if r in roles), None)


def project_roles(db: Session, user: User, scope: Scope = "") -> dict[str, str]:
    """{project id: role} for every project in scope. "mine" is the person's own work: member or lead."""
    if is_admin(user):
        return dict.fromkeys(db.scalars(select(Project.id)), "admin")
    wanted = {"": {"member", "lead", "mentor"}, "mentor": {"mentor"}, "lead": {"lead"}, "mine": {"member", "lead"}}[scope]
    out = {}
    for pid, team_role, is_mentor in db.execute(select(ProjectMember.project_id, ProjectMember.team_role, ProjectMember.is_mentor).where(ProjectMember.user_id == user.id)):
        role = _top(_held(user, team_role, is_mentor) & wanted)
        if role:
            out[pid] = role
    return out


def managed(db: Session, user: User, scope: Scope = "") -> dict[str, str]:
    """The projects where the person sees the whole team. Refused when there are none."""
    roles = {pid: role for pid, role in project_roles(db, user, scope).items() if role in FULL}
    if not roles and user.role == "student":
        raise fail(403, "This area is for team leads and mentors.")
    return roles


def roles_in(db: Session, user: User, project_id: str) -> set[str]:
    if is_admin(user):
        return {"admin"}
    row = db.get(ProjectMember, (project_id, user.id))
    return _held(user, row.team_role, row.is_mentor) if row else set()


def role_in(db: Session, user: User, project_id: str) -> str | None:
    """The highest role this person has in the project, or None when they may not see it."""
    return _top(roles_in(db, user, project_id))


def sees(roles: dict[str, str], scope: Scope, user: User, project_id: str, owner_id: str) -> bool:
    """May this person see a record of `owner_id` in this project?"""
    return owner_id == user.id or (scope != "mine" and roles.get(project_id) in FULL)


def get_project(db: Session, user: User, project_id: str) -> Project:
    p = db.get(Project, project_id)
    if p is None or role_in(db, user, project_id) is None:
        raise fail(404, "Project not found")
    return p


def check_open(p: Project) -> None:
    if p.archived_at is not None:
        raise fail(409, "This project is archived. Restore it before making changes.")


def get_editable_project(db: Session, user: User, project_id: str, *roles: str) -> Project:
    """A project the user can see, that is not archived, and where they have one of these roles."""
    p = get_project(db, user, project_id)
    if not roles_in(db, user, project_id) & set(roles):
        raise fail(403, "Your role in this project cannot do this.")
    check_open(p)
    return p


def members(db: Session, project_id: str, *team_roles: str, active: bool = False) -> list[User]:
    q = select(User).join(ProjectMember, ProjectMember.user_id == User.id).where(ProjectMember.project_id == project_id)
    if team_roles:
        q = q.where(or_(ProjectMember.team_role.in_(team_roles), GUIDES if "mentor" in team_roles else false()))
    if active:
        q = q.where(User.is_active)
    return list(db.scalars(q.order_by(User.full_name)))


def team(db: Session, project_id: str) -> list[User]:
    """The students who do the work: members and the lead."""
    return members(db, project_id, "member", "lead", active=True)


def visible_people_ids(db: Session, user: User, scope: Scope = "") -> set[str]:
    """Everyone for admins. Otherwise the people in the projects this person mentors or leads."""
    if is_admin(user):
        return set(db.scalars(select(User.id)))
    ids = [pid for pid, role in project_roles(db, user, scope).items() if role in FULL]
    return {user.id, *db.scalars(select(ProjectMember.user_id).where(ProjectMember.project_id.in_(ids)))}


def get_person(db: Session, user: User, person_id: str) -> User:
    person = user if person_id == "me" else db.get(User, person_id)
    if person is None or (person.id != user.id and person.id not in visible_people_ids(db, user)):
        raise fail(404, "Person not found")
    return person


def sync_mentor_assignments(db: Session, project_id: str) -> None:
    """Every mentor in a project guides every student in it. The student screens read this table."""
    db.flush()
    students = {u.id for u in members(db, project_id, "member", "lead")}
    mentors = {u.id for u in members(db, project_id, "mentor")}
    wanted = {(s, m) for s in students for m in mentors if s != m}
    rows = list(db.scalars(select(MentorAssignment).where(MentorAssignment.project_id == project_id)))
    for r in rows:
        if (r.student_id, r.mentor_id) in wanted:
            wanted.discard((r.student_id, r.mentor_id))
        else:
            db.delete(r)
    for s, m in wanted:
        db.add(MentorAssignment(student_id=s, mentor_id=m, project_id=project_id))
