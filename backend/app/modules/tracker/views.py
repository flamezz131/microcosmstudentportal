"""Turns database rows into the JSON the web app reads (camelCase, UTC timestamps)."""

from datetime import datetime

from app.models import Deliverable, Document, Issue, Meeting, Milestone, ProgressEntry, Project, ProjectMember, Task, User
from app.modules.tracker import metrics as m
from app.schemas.base import _utc_z


def ts(d: datetime | None) -> str | None:
    return _utc_z(d) if d else None


def person_ref(u: User) -> dict:
    return {"id": u.id, "name": u.full_name, "role": u.role}


def task(snap: m.Snapshot, t: Task) -> dict:
    return {
        "id": t.id, "projectId": t.project_id, "projectTitle": snap.projects[t.project_id].title, "milestoneId": t.milestone_id, "title": t.title,
        "status": snap.status(t), "priority": t.priority, "dueDate": t.due_date, "progress": 100 if t.status == "approved" else t.progress,
        "student": person_ref(t.student), "groupId": t.group_id, "reviewStage": t.review_stage, "createdAt": ts(t.created_at), "approvedAt": ts(t.approved_at),
        "late": t.status not in ("approved", "submitted") and t.due_date < snap.now, "started": t.status != "assigned",
    }  # fmt: skip


def review(r, reviewer: User, version: int | None = None) -> dict:
    return {"id": r.id, "reviewer": reviewer.full_name, "stage": r.stage, "decision": r.decision, "text": r.text, "scores": r.scores or {}, "version": version, "createdAt": ts(r.created_at)}


def task_detail(snap: m.Snapshot, t: Task, group: list[Task], role: str | None, review_as: str | None) -> dict:
    return {
        **task(snap, t),
        "description": t.description,
        "assignedBy": t.assigner.full_name,
        "myRole": role,
        "reviewAs": review_as,
        "group": [{"taskId": g.id, "student": person_ref(g.student), "status": snap.status(g)} for g in group],
        "comments": [{"id": c.id, "author": c.author.full_name, "authorRole": snap.label(c.author, t.project_id), "text": c.text, "createdAt": ts(c.created_at)} for c in t.comments],
        "submissions": [{"id": s.id, "version": s.version, "note": s.note, "links": list(s.evidence_links or []), "submittedAt": ts(s.submitted_at)} for s in t.submissions],
        "reviews": [review(r, r.mentor) for r in t.reviews],
    }


def document(d: Document, project_title: str) -> dict:
    last = d.versions[-1] if d.versions else None
    return {
        "id": d.id, "projectId": d.project_id, "projectTitle": project_title, "student": person_ref(d.student), "title": d.title, "kind": d.kind,
        "deliverableId": d.deliverable_id, "periodStart": d.period_start, "periodEnd": d.period_end, "status": d.status,
        "version": last.version if last else 0, "submittedAt": ts(last.submitted_at) if last else None, "createdAt": ts(d.created_at),
    }  # fmt: skip


def document_detail(d: Document, project_title: str, deliverable: Deliverable | None, role: str | None, review_as: str | None) -> dict:
    return {
        **document(d, project_title),
        "myRole": role,
        "reviewAs": review_as,
        "deliverableTitle": deliverable.title if deliverable else None,
        "versions": [{"id": v.id, "version": v.version, "note": v.note, "links": list(v.links or []), "submittedAt": ts(v.submitted_at)} for v in d.versions],
        "reviews": [review(r, r.reviewer, r.version) for r in d.reviews],
    }


def milestone(snap: m.Snapshot, x: Milestone) -> dict:
    inside = [t for t in snap.tasks if t.milestone_id == x.id]
    done = sum(t.status == "approved" for t in inside)
    return {
        "id": x.id, "projectId": x.project_id, "title": x.title, "dueDate": x.due_date, "tasks": len(inside), "approved": done,
        "progress": m.percent(done, len(inside)) or 0, "reached": m.milestone_reached(snap, x),
    }  # fmt: skip


def deliverable(snap: m.Snapshot, d: Deliverable) -> dict:
    docs = [x for x in snap.documents if x.deliverable_id == d.id]
    waiting = any(x.status in ("leader_review", "mentor_review") for x in docs)
    state = "approved" if d.approved_at else "in_review" if waiting else "overdue" if d.due_date < snap.now else "pending"
    return {"id": d.id, "projectId": d.project_id, "title": d.title, "description": d.description, "dueDate": d.due_date, "approvedAt": ts(d.approved_at), "state": state}


def issue(i: Issue, project_title: str, task_title: str | None, role: str | None) -> dict:
    return {
        "id": i.id, "projectId": i.project_id, "projectTitle": project_title, "taskId": i.task_id, "taskTitle": task_title, "reporter": person_ref(i.reporter),
        "kind": i.kind, "title": i.title, "description": i.description, "severity": i.severity, "status": i.status, "resolution": i.resolution, "canEscalate": role in ("lead", "mentor"),
        "createdAt": ts(i.created_at), "resolvedAt": ts(i.resolved_at),
    }  # fmt: skip


def meeting(x: Meeting, project_title: str, me: User, role: str | None) -> dict:
    return {
        "id": x.id, "projectId": x.project_id, "projectTitle": project_title, "kind": x.kind, "title": x.title, "startsAt": ts(x.starts_at), "location": x.location,
        "minutes": x.minutes, "canEdit": x.created_by == me.id or (role == "admin" and x.kind == "meeting"), "createdBy": person_ref(x.creator),
        "actionItems": [{"id": a.id, "text": a.text, "ownerId": a.owner_id, "owner": a.owner.full_name if a.owner else None, "dueDate": a.due_date, "done": a.done, "canTick": role != "member" or a.owner_id == me.id} for a in x.action_items],
    }  # fmt: skip


def weekly(w: ProgressEntry) -> dict:
    return {
        "id": w.id, "projectId": w.project_id, "weekStart": w.week_start, "student": person_ref(w.student), "workCompleted": w.work_completed,
        "tasksPending": w.tasks_pending, "challenges": w.challenges, "contributions": w.project_contributions, "nextWeekPlan": w.next_week_plan,
        "links": list(w.evidence_links or []), "hours": w.hours, "submittedAt": ts(w.submitted_at),
        "feedback": [{"id": f.id, "author": f.author.full_name, "authorRole": f.author.role if f.author.role != "student" else "lead or mentor", "text": f.text, "createdAt": ts(f.created_at)} for f in w.feedback],
    }  # fmt: skip


def project_row(snap: m.Snapshot, p: Project, role: str | None = None) -> dict:
    """`role` is what the person asking is in this project: admin, mentor, lead or member."""
    tasks = [t for t in snap.tasks if t.project_id == p.id]
    docs = [d for d in snap.documents if d.project_id == p.id]
    outputs = [d for d in snap.deliverables if d.project_id == p.id]
    marks = [x for x in snap.milestones if x.project_id == p.id]
    people = [(mem, u) for mem, u in snap.members if mem.project_id == p.id]
    state, reasons = m.health(snap, p)
    stage = m.lifecycle_stage(snap, p)
    nxt = min((x for x in marks if not m.milestone_reached(snap, x)), key=lambda x: x.due_date, default=None)
    return {
        "id": p.id, "title": p.title, "summary": p.summary, "status": "Archived" if p.archived_at else p.status, "startDate": p.start_date, "endDate": p.end_date,
        "health": state, "healthReasons": reasons, "stage": stage, "stageName": m.LIFECYCLE[stage], "progress": m.verified_progress(snap, p.id),
        "myRole": role, "leadMentors": any(mem.is_mentor for mem, _ in people), "students": sum(mem.team_role != "mentor" for mem, _ in people),
        "leads": [u.full_name for mem, u in people if mem.team_role == "lead"], "mentors": [u.full_name for mem, u in sorted(people, key=lambda x: x[1].role == "student") if mem.guides],
        "tasks": len(tasks), "approvedTasks": sum(t.status == "approved" for t in tasks), "overdueTasks": sum(snap.status(t) == "overdue" for t in tasks),
        "pendingReviews": sum(t.status == "submitted" for t in tasks) + sum(d.status in ("leader_review", "mentor_review") for d in docs),
        "deliverables": len(outputs), "pendingDeliverables": sum(d.approved_at is None for d in outputs),
        "milestones": len(marks), "milestonesReached": sum(m.milestone_reached(snap, x) for x in marks),
        "openIssues": sum(i.project_id == p.id and i.status != "resolved" for i in snap.issues),
        "nextMilestone": {"title": nxt.title, "dueDate": nxt.due_date} if nxt else None,
    }  # fmt: skip


def member(snap: m.Snapshot, mem: ProjectMember, u: User, full: bool) -> dict:
    out = {**person_ref(u), "teamRole": mem.team_role, "isMentor": mem.is_mentor, "memberRole": mem.member_role, "joinedAt": ts(mem.joined_at), "status": u.status}
    if full and mem.team_role != "mentor":
        mine = [t for t in snap.tasks if t.project_id == mem.project_id and t.student_id == u.id]
        out |= {"tasks": len(mine), "approvedTasks": sum(t.status == "approved" for t in mine), "overdueTasks": sum(snap.status(t) == "overdue" for t in mine)}
    return out
