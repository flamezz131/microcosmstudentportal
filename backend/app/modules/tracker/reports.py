"""The team lead's weekly report on the whole project, and the mentor's answer to it."""

from datetime import date, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import current_user
from app.models import Project, ProjectReport, User, utcnow
from app.modules.student.service import clean_links
from app.modules.tracker import access, views
from app.modules.tracker import metrics as m
from app.modules.tracker import schemas as s
from app.modules.tracker.access import fail
from app.services.activity import log, notify_all

router = APIRouter(tags=["reports"])
Db = Depends(get_db)
Me = Depends(current_user)


def out(r: ProjectReport, title: str, role: str | None) -> dict:
    return {
        "id": r.id, "projectId": r.project_id, "projectTitle": title, "weekStart": r.week_start, "author": r.author.full_name, "completed": r.completed, "challenges": r.challenges,
        "nextPlan": r.next_plan, "links": list(r.links or []), "numbers": r.numbers or {}, "submittedAt": views.ts(r.submitted_at), "feedback": r.feedback,
        "reviewer": r.reviewer.full_name if r.reviewer else None, "reviewedAt": views.ts(r.reviewed_at), "canReview": role in ("mentor", "admin") and r.reviewed_at is None,
    }  # fmt: skip


def week_numbers(db: Session, p: Project, start: date) -> dict:
    """The team's figures for one week, so the lead does not have to count."""
    snap, end = m.load(db, [p.id]), start + timedelta(days=6)
    team = [u for u in snap.students().values() if u.is_active]
    entries = [w for w in snap.weekly if w.project_id == p.id and w.week_start == start]
    return {
        "approved": sum(t.approved_at is not None and start <= m.local_day(t.approved_at) <= end for t in snap.tasks),
        "due": sum(start <= t.due_date <= end for t in snap.tasks),
        "overdue": sum(snap.status(t) == "overdue" for t in snap.tasks),
        "inReview": sum(t.status == "submitted" for t in snap.tasks),
        "updates": len({w.student_id for w in entries}), "team": len(team), "hours": sum(w.hours for w in entries),
        "openIssues": sum(i.status != "resolved" for i in snap.issues), "progress": m.verified_progress(snap, p.id),
    }  # fmt: skip


@router.get("/project-reports")
def list_reports(project_id: str | None = None, scope: access.Scope = "", db: Session = Db, me: User = Me):
    """Everyone on a project can read its reports."""
    roles = {access.get_project(db, me, project_id).id: access.role_in(db, me, project_id)} if project_id else access.project_roles(db, me, scope)
    q = select(ProjectReport, Project).join(Project, Project.id == ProjectReport.project_id).where(ProjectReport.project_id.in_(list(roles)))
    if not project_id:
        q = q.where(Project.archived_at.is_(None))
    # An archived project is read only, so nobody is offered to answer its reports.
    return [out(r, p.title, roles[p.id] if p.archived_at is None else None) for r, p in db.execute(q.order_by(ProjectReport.week_start.desc(), Project.title))]


@router.get("/projects/{project_id}/report-numbers/{week}")
def report_numbers(project_id: str, week: date, db: Session = Db, me: User = Me):
    p = access.get_project(db, me, project_id)
    if access.role_in(db, me, p.id) not in access.FULL:
        raise fail(403, "Your role in this project cannot do this.")
    return week_numbers(db, p, m.monday(week))


@router.put("/projects/{project_id}/report")
def save_report(project_id: str, body: s.ProjectReportInput, db: Session = Db, me: User = Me):
    """Send the report, or correct it until the mentor has answered."""
    p = access.get_editable_project(db, me, project_id, "lead")
    start = m.monday(body.week_start)
    if start > m.monday(date.today()):
        raise fail(422, "You cannot report a week that has not started")
    row = db.scalar(select(ProjectReport).where(ProjectReport.project_id == p.id, ProjectReport.week_start == start))
    if row is not None and row.reviewed_at is not None:
        raise fail(409, "The mentor has already answered this report, so it cannot be changed.")
    links = clean_links(db, me, body.links)
    if row is None:
        row = ProjectReport(project_id=p.id, week_start=start, feedback="")
        db.add(row)
        notify_all(db, access.members(db, p.id, "mentor"), "review_waiting", "Weekly project report", f"{me.full_name} sent the report for “{p.title}”.", "/reports")
        log(db, me, "submit", "project_report", p.id, f"Sent the weekly project report for {start:%d %b}", p.id, "progress")
    row.author_id, row.completed, row.challenges, row.next_plan, row.links = me.id, body.completed, body.challenges, body.next_plan, links
    row.numbers, row.submitted_at = week_numbers(db, p, start), utcnow()
    db.commit()
    db.refresh(row)
    return out(row, p.title, "lead")


@router.post("/project-reports/{report_id}/feedback")
def answer_report(report_id: str, body: s.FeedbackInput, db: Session = Db, me: User = Me):
    row = db.get(ProjectReport, report_id)
    if row is None:
        raise fail(404, "Report not found")
    p = access.get_editable_project(db, me, row.project_id, "mentor", "admin")
    if row.reviewed_at is not None:
        raise fail(409, "This report already has feedback.")
    row.feedback, row.reviewer_id, row.reviewed_at = body.text, me.id, utcnow()
    notify_all(db, [row.author], "feedback_received", "Feedback on your project report", body.text[:200], "/lead/report")
    log(db, me, "feedback", "project_report", row.id, f"Answered the weekly project report for {row.week_start:%d %b}", p.id, "feedback")
    db.commit()
    db.refresh(row)
    return out(row, p.title, access.role_in(db, me, p.id))
