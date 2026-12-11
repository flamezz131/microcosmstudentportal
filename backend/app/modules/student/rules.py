"""
Business rules for the student side. They are the same as src/modules/student/services/rules.ts
in the frontend. If you change one, change both and their tests.
"""

from datetime import date

# Statuses a student may move a task to. "submitted" is reached only by submitting work.
STUDENT_MOVES: dict[str, list[str]] = {
    "assigned": ["in_progress", "blocked"],
    "in_progress": ["blocked"],
    "needs_changes": ["in_progress", "blocked"],
    "blocked": ["in_progress"],
    "overdue": ["in_progress", "blocked"],
    "submitted": [],
    "approved": [],
}


def allowed_student_statuses(current: str) -> list[str]:
    return list(STUDENT_MOVES[current])


def can_submit(current: str) -> bool:
    return current in ("in_progress", "needs_changes", "overdue")


def effective_status(status: str, due: date, today: date) -> str:
    """Assigned or in-progress tasks past their due date show as overdue."""
    if status in ("assigned", "in_progress") and due < today:
        return "overdue"
    return status


def is_open(status: str) -> bool:
    return status not in ("approved", "submitted")


def check_event_response(
    current: str | None,
    new: str,
    start: date,
    deadline: date | None,
    evidence_count: int,
    today: date,
) -> str | None:
    """Return a short message when the response is not allowed, or None when it is."""
    started = start <= today
    if new in ("interested", "registered"):
        if current in ("attended", "evidence_submitted"):
            return "You already took part in this event."
        if current == new:
            return "You already responded to this event."
        if current == "registered" and new == "interested":
            return "You are already registered."
        if started:
            return "This event has already started."
        if new == "registered" and deadline is not None and deadline < today:
            return "Registration for this event has closed."
        return None
    if new == "attended":
        if current != "registered":
            return "Register for the event first."
        if not started:
            return "You can mark attendance only after the event starts."
        return None
    # evidence_submitted
    if current not in ("attended", "evidence_submitted"):
        return "Mark the event as attended first."
    if evidence_count < 1:
        return "Add at least one evidence link."
    return None
