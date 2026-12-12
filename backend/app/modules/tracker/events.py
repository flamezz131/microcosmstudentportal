"""Events an admin announces to everyone or to chosen project teams, and who responded to them."""

from datetime import date

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import current_user
from app.models import Event, EventRegistration, Project, ProjectMember, User
from app.modules.tracker import access, views
from app.modules.tracker import schemas as s
from app.modules.tracker.access import fail
from app.services.activity import log, notify_all

router = APIRouter(tags=["events"])
Db = Depends(get_db)
Me = Depends(current_user)


def is_for(db: Session, user: User, e: Event) -> bool:
    """No chosen projects means the event is for everyone."""
    if access.is_admin(user) or not e.project_ids:
        return True
    return db.scalar(select(ProjectMember.user_id).where(ProjectMember.user_id == user.id, ProjectMember.project_id.in_(e.project_ids)).limit(1)) is not None


def audience(db: Session, e: Event) -> list[User]:
    """Members, team leads, student mentors and staff mentors of the chosen projects, or everybody."""
    q = select(User).where(User.is_active, User.role != "admin")
    if e.project_ids:
        q = q.where(User.id.in_(select(ProjectMember.user_id).where(ProjectMember.project_id.in_(e.project_ids))))
    return list(db.scalars(q.order_by(User.full_name)))


def out(db: Session, me: User, e: Event, titles: dict[str, str], visible: set[str]) -> dict:
    rows = db.execute(select(EventRegistration, User).join(User, User.id == EventRegistration.student_id).where(EventRegistration.event_id == e.id).order_by(User.full_name)).all()
    mine = next((r.status for r, u in rows if u.id == me.id), None)
    return {
        "id": e.id, "title": e.title, "category": e.category, "description": e.description, "startDate": e.start_date, "endDate": e.end_date, "mode": e.mode, "location": e.location,
        "organizer": e.organizer, "eligibility": e.eligibility, "registrationDeadline": e.registration_deadline, "link": e.link,
        "projects": [{"id": i, "title": titles[i]} for i in e.project_ids or [] if i in titles], "myStatus": mine,
        "canRespond": me.role == "student" and e.start_date > date.today(), "canEdit": access.is_admin(me),
        # Leads and mentors see their own teams; admins see everyone.
        "responses": [{"id": u.id, "name": u.full_name, "status": r.status, "at": views.ts(r.updated_at)} for r, u in rows if u.id in visible and u.id != me.id],
    }  # fmt: skip


def _context(db: Session, me: User) -> tuple[dict[str, str], set[str]]:
    return dict(db.execute(select(Project.id, Project.title)).all()), access.visible_people_ids(db, me)


@router.get("/events")
def list_events(db: Session = Db, me: User = Me):
    titles, visible = _context(db, me)
    return [out(db, me, e, titles, visible) for e in db.scalars(select(Event).order_by(Event.start_date)) if is_for(db, me, e)]


def _fill(db: Session, e: Event, body: s.EventInput) -> None:
    if body.end_date and body.end_date < body.start_date:
        raise fail(422, "The event ends before it starts")
    if body.registration_deadline and body.registration_deadline > (body.end_date or body.start_date):
        raise fail(422, "The last date to apply is after the event")
    ids = list(dict.fromkeys(body.project_ids))
    if ids and len(db.scalars(select(Project.id).where(Project.id.in_(ids))).all()) != len(ids):
        raise fail(422, "One of the chosen projects does not exist")
    for k, v in body.model_dump(exclude={"project_ids", "link"}).items():
        setattr(e, k, v)
    e.project_ids, e.link = ids, body.link or None


@router.post("/events", status_code=201)
def create_event(body: s.EventInput, db: Session = Db, me: User = Me):
    access.require_admin(me)
    e = Event(created_by=me.id)
    _fill(db, e, body)
    db.add(e)
    db.flush()
    last = f" Apply by {e.registration_deadline:%d %b}." if e.registration_deadline else ""
    notify_all(db, audience(db, e), "event_new", f"New event: {e.title}", f"{e.category} on {e.start_date:%d %b}.{last}", "/events")
    log(db, me, "create", "event", e.id, f"Announced the event “{e.title}”", kind="event")
    db.commit()
    return out(db, me, e, *_context(db, me))


@router.put("/events/{event_id}")
def edit_event(event_id: str, body: s.EventInput, db: Session = Db, me: User = Me):
    access.require_admin(me)
    e = db.get(Event, event_id)
    if e is None:
        raise fail(404, "Event not found")
    before, knew = (e.start_date, e.registration_deadline, e.location, e.link), {u.id for u in audience(db, e)}
    _fill(db, e, body)
    people = audience(db, e)
    moved = before != (e.start_date, e.registration_deadline, e.location, e.link)
    notify_all(db, [u for u in people if u.id not in knew], "event_new", f"New event: {e.title}", f"{e.category} on {e.start_date:%d %b}.", "/events")
    if moved:
        notify_all(db, [u for u in people if u.id in knew], "event_new", f"Event changed: {e.title}", f"Now on {e.start_date:%d %b}, {e.location}. Check the details.", "/events")
    log(db, me, "update", "event", e.id, f"Updated the event “{e.title}”", kind="event")
    db.commit()
    return out(db, me, e, *_context(db, me))


@router.delete("/events/{event_id}", status_code=204)
def delete_event(event_id: str, db: Session = Db, me: User = Me):
    access.require_admin(me)
    e = db.get(Event, event_id)
    if e is None:
        raise fail(404, "Event not found")
    if e.start_date >= date.today():
        notify_all(db, audience(db, e), "event_new", f"Event cancelled: {e.title}", "This event will not take place.", "/events")
    log(db, me, "delete", "event", e.id, f"Deleted the event “{e.title}”", kind="event")
    for r in db.scalars(select(EventRegistration).where(EventRegistration.event_id == e.id)):
        db.delete(r)
    db.flush()
    db.delete(e)
    db.commit()
