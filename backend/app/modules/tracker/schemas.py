"""Request shapes for the tracker. Responses are plain camelCase dictionaries built in views.py."""

from datetime import date, datetime
from typing import Annotated, Literal

from pydantic import Field, StringConstraints

from app.schemas.base import CamelModel

Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=3, max_length=200)]
Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=160)]
Text = Annotated[str, StringConstraints(strip_whitespace=True, max_length=4000)]
Short = Annotated[str, StringConstraints(strip_whitespace=True, max_length=120)]
Email = Annotated[str, StringConstraints(strip_whitespace=True, to_lower=True, max_length=255, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")]
WebLink = Annotated[str, StringConstraints(strip_whitespace=True, max_length=300, pattern=r"^(https?://\S+)?$")]
Priority = Literal["low", "medium", "high"]


class StrictModel(CamelModel):
    model_config = {**CamelModel.model_config, "extra": "forbid"}


class RegisterInput(StrictModel):
    name: Name
    email: Email
    password: Annotated[str, StringConstraints(min_length=8, max_length=64)]
    roll_number: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=40)]
    department: Short = ""
    year: Annotated[str, StringConstraints(strip_whitespace=True, max_length=40)] = ""
    skills: list[Short] = []


class ProjectInput(StrictModel):
    title: Title
    summary: Annotated[str, StringConstraints(strip_whitespace=True, max_length=300)] = ""
    description: Text = ""
    objectives: list[Annotated[str, StringConstraints(strip_whitespace=True, max_length=300)]] = []
    start_date: date
    end_date: date | None = None
    repo_url: WebLink = ""


class ProjectChange(StrictModel):
    title: Title | None = None
    summary: Annotated[str, StringConstraints(strip_whitespace=True, max_length=300)] | None = None
    description: Text | None = None
    objectives: list[Annotated[str, StringConstraints(strip_whitespace=True, max_length=300)]] | None = None
    start_date: date | None = None
    end_date: date | None = None
    repo_url: WebLink | None = None
    status: Literal["Active", "Planning"] | None = None


class CompleteInput(StrictModel):
    final_evaluation: Annotated[str, StringConstraints(strip_whitespace=True, min_length=10, max_length=4000)]


class ArchiveInput(StrictModel):
    archived: bool


class MemberInput(StrictModel):
    user_id: str
    team_role: Literal["member", "lead", "mentor"] = "member"
    is_mentor: bool | None = None  # also the student mentor; None leaves it as it is
    member_role: Short = ""


class StartInput(StrictModel):
    start_date: date
    end_date: date | None = None


class MilestoneInput(StrictModel):
    title: Title
    due_date: date


class DeliverableInput(StrictModel):
    title: Title
    description: Text = ""
    due_date: date


class WeeklyPlanInput(StrictModel):
    week_start: date
    objectives: list[Annotated[str, StringConstraints(strip_whitespace=True, max_length=300)]]
    expected_outcome: Text = ""


class FeedbackInput(StrictModel):
    text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1000)]


class TaskInput(StrictModel):
    project_id: str
    title: Title
    description: Text = ""
    priority: Priority = "medium"
    due_date: date
    milestone_id: str | None = None
    student_ids: list[str] = Field(min_length=1, max_length=40)


class TaskEdit(StrictModel):
    title: Title | None = None
    description: Text | None = None
    priority: Priority | None = None
    due_date: date | None = None
    milestone_id: str | None = None
    status: Literal["assigned", "in_progress", "submitted", "needs_changes", "approved", "blocked"] | None = None  # admins only


class ReviewInput(StrictModel):
    decision: Literal["approved", "needs_changes"]
    text: Text = ""
    scores: dict[str, int] = {}


class DocumentInput(StrictModel):
    project_id: str
    title: Title
    kind: Literal["weekly_report", "report", "deliverable", "other"] = "report"
    deliverable_id: str | None = None
    period_start: date | None = None
    period_end: date | None = None
    note: Text = ""
    links: list[str]


class VersionInput(StrictModel):
    note: Text = ""
    links: list[str]


class IssueInput(StrictModel):
    project_id: str
    task_id: str | None = None
    kind: Literal["blocker", "dependency", "risk"] = "blocker"
    title: Title
    description: Text = ""
    severity: Priority = "medium"


class IssueChange(StrictModel):
    action: Literal["escalate", "resolve", "reopen"]
    resolution: Text = ""


class ActionItemInput(StrictModel):
    id: str | None = None
    text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=300)]
    owner_id: str | None = None
    due_date: date | None = None
    done: bool = False


class MeetingInput(StrictModel):
    project_id: str
    kind: Literal["meeting", "mentoring"] = "meeting"
    title: Title
    starts_at: datetime
    location: Annotated[str, StringConstraints(strip_whitespace=True, max_length=300)] = ""
    minutes: Annotated[str, StringConstraints(strip_whitespace=True, max_length=10000)] = ""
    action_items: list[ActionItemInput] = []


class DoneInput(StrictModel):
    done: bool


class PersonInput(StrictModel):
    name: Name
    email: Email
    role: Literal["student", "mentor", "admin"] = "student"
    roll_number: Annotated[str, StringConstraints(strip_whitespace=True, max_length=40)] = ""
    department: Short = ""
    year: Annotated[str, StringConstraints(strip_whitespace=True, max_length=40)] = ""
    skills: list[Short] = []


class PersonChange(StrictModel):
    name: Name | None = None
    email: Email | None = None
    headline: Short | None = None
    phone: Annotated[str, StringConstraints(strip_whitespace=True, pattern=r"^([+\d][\d\s-]{6,16})?$")] | None = None
    github: WebLink | None = None
    linkedin: WebLink | None = None
    roll_number: Annotated[str, StringConstraints(strip_whitespace=True, max_length=40)] | None = None
    department: Short | None = None
    year: Annotated[str, StringConstraints(strip_whitespace=True, max_length=40)] | None = None
    skills: list[Short] | None = None


class AccountStatusInput(StrictModel):
    status: Literal["active", "deactivated"]


class ImportRow(CamelModel):
    """One CSV line. Checked row by row, so one bad line does not stop the rest."""

    name: str = ""
    email: str = ""
    roll_number: str = ""
    department: str = ""
    year: str = ""
    skills: str = ""


class ImportInput(StrictModel):
    rows: list[ImportRow] = Field(min_length=1, max_length=100)  # each password is hashed, so keep a request short


class PhotoInput(StrictModel):
    file_id: str | None = None


class ProjectReportInput(StrictModel):
    week_start: date
    completed: Annotated[str, StringConstraints(strip_whitespace=True, min_length=10, max_length=4000)]
    challenges: Text = ""
    next_plan: Annotated[str, StringConstraints(strip_whitespace=True, min_length=5, max_length=4000)]
    links: list[str] = []


class EventInput(StrictModel):
    title: Title
    category: Literal["External competition", "Hackathon", "Conference", "Workshop", "Project opportunity", "Microcosm event", "Meeting or review"]
    description: Text = ""
    start_date: date
    end_date: date | None = None
    mode: Literal["On campus", "Online", "Hybrid"] = "On campus"
    location: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=200)]
    organizer: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=160)] = "Kumaraguru Microcosm"
    eligibility: Annotated[str, StringConstraints(strip_whitespace=True, max_length=200)] = ""
    registration_deadline: date | None = None
    link: WebLink = ""
    project_ids: list[str] = []
