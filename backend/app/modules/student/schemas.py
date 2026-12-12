"""Response and request shapes. They mirror src/modules/student/types/index.ts."""

from datetime import date
from typing import Literal

from pydantic import Field, field_validator

from app.schemas.base import CamelModel, UTCDateTime

TaskStatus = Literal["assigned", "in_progress", "submitted", "needs_changes", "approved", "blocked", "overdue"]
Priority = Literal["low", "medium", "high"]
RegistrationStatus = Literal["interested", "registered", "attended", "evidence_submitted"]


class StudentProfileData(CamelModel):
    id: str
    name: str
    email: str
    roll_number: str
    department: str
    year: str
    headline: str
    bio: str
    skills: list[str]
    interests: list[str]
    github: str
    linkedin: str
    phone: str
    photo_id: str | None = None


class ProfileUpdate(CamelModel):
    """Only these fields can be changed by a student. Unknown fields are rejected."""

    model_config = {**CamelModel.model_config, "extra": "forbid"}

    bio: str | None = None
    headline: str | None = None
    skills: list[str] | None = None
    interests: list[str] | None = None
    github: str | None = None
    linkedin: str | None = None
    phone: str | None = None


class Milestone(CamelModel):
    id: str
    project_id: str
    title: str
    due_date: date
    progress: int
    task_ids: list[str]
    reached: bool


class TaskSummary(CamelModel):
    id: str
    project_id: str
    project_title: str
    milestone_id: str | None
    title: str
    status: TaskStatus
    priority: Priority
    due_date: date
    progress: int


class TaskComment(CamelModel):
    id: str
    author: str
    author_role: str  # student, mentor, leader, manager or admin
    text: str
    created_at: UTCDateTime


class TaskSubmission(CamelModel):
    id: str
    task_id: str
    version: int
    note: str
    evidence_links: list[str]
    submitted_at: UTCDateTime


class TaskReview(CamelModel):
    id: str
    task_id: str
    mentor: str
    decision: Literal["approved", "needs_changes", "comment"]
    stage: str = "mentor"  # "leader" = checked by the leader, "mentor" = final evaluation
    scores: dict[str, int] = {}
    text: str
    created_at: UTCDateTime


class TaskDetail(TaskSummary):
    description: str
    assigned_by: str
    created_at: UTCDateTime
    comments: list[TaskComment]
    submissions: list[TaskSubmission]
    reviews: list[TaskReview]
    allowed_statuses: list[TaskStatus]


class TaskChange(CamelModel):
    model_config = {**CamelModel.model_config, "extra": "forbid"}

    status: TaskStatus | None = None
    progress: int | None = Field(default=None)


class CommentInput(CamelModel):
    text: str


class SubmissionInput(CamelModel):
    note: str
    evidence_links: list[str] = []


class ProjectSummary(CamelModel):
    id: str
    title: str
    summary: str
    status: Literal["Active", "Planning", "Completed"]
    my_role: str
    mentors: list[str]
    progress: int
    open_tasks: int
    next_milestone: str | None
    featured: bool


class TeamMember(CamelModel):
    name: str
    role: str


class ProjectDetail(ProjectSummary):
    description: str
    objectives: list[str]
    team: list[TeamMember]
    milestones: list[Milestone]
    tasks: list[TaskSummary]
    start_date: date


class WeeklyProgressInput(CamelModel):
    project_id: str | None = None
    week_start: date
    work_completed: str
    tasks_pending: str = ""
    challenges: str = ""
    skills_learned: str = ""
    project_contributions: str = ""
    next_week_plan: str
    evidence_links: list[str] = []
    hours: int = 0

    @field_validator("hours", mode="before")
    @classmethod
    def _whole_hours(cls, v):  # the form sends a number
        return int(v)


class WeeklyNote(CamelModel):
    id: str
    author: str
    author_role: str
    text: str
    created_at: UTCDateTime


class WeeklyProgress(CamelModel):
    id: str
    project_id: str | None = None
    feedback: list[WeeklyNote] = []
    week_start: date
    work_completed: str
    tasks_pending: str
    challenges: str
    skills_learned: str
    project_contributions: str
    next_week_plan: str
    evidence_links: list[str]
    hours: int
    submitted_at: UTCDateTime


class MonthlyProgress(CamelModel):
    month: str
    label: str
    weekly_updates: int
    hours: int
    tasks_completed: int
    milestones_reached: int
    skills_learned: list[str]
    highlights: list[str]
    plan_progress: int


class StudentEvent(CamelModel):
    id: str
    title: str
    category: str
    description: str
    start_date: date
    end_date: date | None
    mode: Literal["On campus", "Online", "Hybrid"]
    location: str
    organizer: str
    eligibility: str
    registration_deadline: date | None
    link: str | None
    my_status: RegistrationStatus | None
    evidence_links: list[str]


class EventResponse(CamelModel):
    status: RegistrationStatus
    evidence_links: list[str] = []


class PortalNotification(CamelModel):
    id: str
    type: str
    title: str
    body: str
    link: str | None
    read: bool
    created_at: UTCDateTime


class StudentAchievement(CamelModel):
    id: str
    title: str
    kind: Literal["Certificate", "Badge", "Award", "Contribution"]
    awarded_at: date
    description: str
    project_title: str | None


class ActivityItem(CamelModel):
    id: str
    text: str
    at: UTCDateTime
    kind: Literal["task", "progress", "event", "feedback", "achievement"]


class WeeklyChartPoint(CamelModel):
    label: str
    hours: int
    tasks_done: int


class Counter(CamelModel):
    reached: int = 0
    total: int = 0
    done: int = 0
    percent: int


class NextAction(CamelModel):
    title: str
    meta: str
    to: str


class DashboardData(CamelModel):
    profile: StudentProfileData
    tasks_due_this_week: list[TaskSummary]
    overdue_count: int
    active_projects: list[ProjectSummary]
    monthly_milestones: Counter
    weekly_tasks: Counter
    overall_progress: int
    upcoming_events: list[StudentEvent]
    unread_notifications: int
    recent_feedback: list[TaskReview]
    weekly_chart: list[WeeklyChartPoint]
    timeline: list[ActivityItem]
    next_actions: list[NextAction]
    events_joined: int


class TaskStats(CamelModel):
    total: int
    approved: int
    submitted: int
    in_progress: int
    overdue: int


class ReportProject(CamelModel):
    title: str
    role: str
    progress: int


class ReportMilestone(CamelModel):
    title: str
    project: str
    reached: bool


class ReportEvent(CamelModel):
    title: str
    date: date
    status: RegistrationStatus


class StudentReport(CamelModel):
    generated_at: UTCDateTime
    period_label: str
    student: StudentProfileData
    task_stats: TaskStats
    projects: list[ReportProject]
    milestones: list[ReportMilestone]
    weekly: list[WeeklyProgress]
    monthly: list[MonthlyProgress]
    events: list[ReportEvent]
    achievements: list[StudentAchievement]
    feedback: list[TaskReview]
    total_hours: int


class UploadedFile(CamelModel):
    id: str
    name: str
    size: int
    link: str
