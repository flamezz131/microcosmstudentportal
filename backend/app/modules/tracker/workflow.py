"""
The review path shared by tasks and documents:

    student submits -> team lead checks -> mentor evaluates -> approved

A correction at either step sends the work back to the student, and the next version starts again
with the lead. The lead's own work, and work in a project with no lead, goes straight to the mentor.
The first step is stored as "leader" (stage) and "leader_review" (document status).
"""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Document, Project, Task, User
from app.modules.tracker import access
from app.services.activity import notify_all

CRITERIA = ("Technical quality", "Completeness", "Documentation", "Problem solving")


STAGE_OF = {"lead": "leader", "mentor": "mentor"}


def reviewers(db: Session, project_id: str, stage: str) -> list[User]:
    return access.members(db, project_id, "lead" if stage == "leader" else "mentor", active=True)


def first_stage(db: Session, project_id: str, author_id: str) -> str:
    """Nobody checks their own work."""
    return "leader" if any(u.id != author_id for u in reviewers(db, project_id, "leader")) else "mentor"


def check_scores(scores: dict[str, int]) -> dict[str, int]:
    clean = {}
    for name, value in scores.items():
        if name not in CRITERIA:
            raise access.fail(422, "Unknown evaluation criterion")
        if not 1 <= value <= 5:
            raise access.fail(422, "Scores go from 1 to 5")
        clean[name] = value
    return clean


def review_as(db: Session, user: User, project_id: str, stage: str | None, author_id: str) -> str | None:
    """
    "lead" for the first check, "mentor" for the final evaluation, or None when this person cannot act.
    Someone who both leads and mentors the project (in the mentor portal), and any admin, can give the
    final evaluation straight away. Nobody reviews their own work.
    """
    if stage is None or user.id == author_id:
        return None
    held = access.roles_in(db, user, project_id)
    if "admin" in held or ("mentor" in held and (stage == "mentor" or "lead" in held)):
        return "mentor"
    return "lead" if stage == "leader" and "lead" in held else None


def check_review(user: User, role: str | None, stage: str | None, decision: str, text: str, scores: dict[str, int]) -> dict[str, int]:
    """Common rules for a review. `role` comes from review_as. Returns the scores to store."""
    if stage is None:
        raise access.fail(409, "Nothing is waiting for review here.")
    if role is None:
        raise access.fail(403, f"This is waiting for the {'team lead' if stage == 'leader' else 'mentor'}.")
    if decision == "needs_changes" and len(text.strip()) < 5:
        raise access.fail(422, "Say what needs to change")
    if role == "lead" or decision == "needs_changes":
        return {}
    clean = check_scores(scores)
    if len(clean) != len(CRITERIA) and not (access.is_admin(user) and not clean):
        raise access.fail(422, "Score every criterion before approving")
    return clean


def task_submitted(db: Session, student: User, t: Task) -> None:
    """Called by the student module after a submission is stored."""
    t.review_stage = first_stage(db, t.project_id, student.id)
    notify_all(db, reviewers(db, t.project_id, t.review_stage), "review_waiting", "Work to review", f"{student.full_name} submitted “{t.title}”.", f"/tasks/{t.id}")


def check_project_open(db: Session, project_id: str) -> None:
    p = db.get(Project, project_id)
    if p is not None:
        access.check_open(p)


def release_leader_stage(db: Session, project_id: str) -> None:
    """With no lead left, work waiting for one moves on to the mentor instead of getting stuck."""
    if reviewers(db, project_id, "leader"):
        return
    for t in db.scalars(select(Task).where(Task.project_id == project_id, Task.review_stage == "leader")):
        t.review_stage = "mentor"
    for d in db.scalars(select(Document).where(Document.project_id == project_id, Document.status == "leader_review")):
        d.status = "mentor_review"
