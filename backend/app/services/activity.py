"""Writing to the activity log and sending in-portal notifications. Used by every module."""

from sqlalchemy.orm import Session

from app.models import AuditLog, Notification, User

def log(db: Session, actor: User, action: str, entity: str, entity_id: str, detail: str, project_id: str | None = None, kind: str = "task") -> None:
    db.add(AuditLog(actor_id=actor.id, action=action, entity=entity, entity_id=entity_id, kind=kind, detail=detail[:300], project_id=project_id))


def notify(db: Session, user: User, type_: str, title: str, body: str, path: str | None = None, dedupe_key: str | None = None) -> None:
    """`path` is the same in every portal, for example "/tasks/<id>". The web app adds its own base."""
    db.add(Notification(user_id=user.id, type=type_, title=title[:200], body=body[:500], link=path, dedupe_key=dedupe_key))


def notify_all(db: Session, users: list[User], type_: str, title: str, body: str, path: str | None = None, skip: User | None = None) -> None:
    for u in {u.id: u for u in users}.values():
        if u.is_active and (skip is None or u.id != skip.id):
            notify(db, u, type_, title, body, path)
