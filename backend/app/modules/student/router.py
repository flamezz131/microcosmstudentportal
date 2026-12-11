from fastapi import APIRouter, Depends, Response, UploadFile, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import current_student
from app.models import User
from app.modules.student import schemas as s
from app.modules.student import service
from app.services import files

router = APIRouter(prefix="/student", tags=["student"])

Db = Depends(get_db)
Me = Depends(current_student)


@router.get("/dashboard", response_model=s.DashboardData)
def dashboard(db: Session = Db, me: User = Me):
    return service.dashboard(db, me)


@router.get("/profile", response_model=s.StudentProfileData)
def get_profile(db: Session = Db, me: User = Me):
    return service.get_profile(db, me)


@router.put("/profile", response_model=s.StudentProfileData)
def put_profile(body: s.ProfileUpdate, db: Session = Db, me: User = Me):
    return service.update_profile(db, me, body)


@router.get("/projects", response_model=list[s.ProjectSummary])
def projects(db: Session = Db, me: User = Me):
    return service.list_projects(db, me)


@router.get("/projects/{project_id}", response_model=s.ProjectDetail)
def project(project_id: str, db: Session = Db, me: User = Me):
    return service.get_project(db, me, project_id)


@router.get("/tasks", response_model=list[s.TaskSummary])
def tasks(db: Session = Db, me: User = Me):
    return service.list_tasks(db, me)


@router.get("/tasks/{task_id}", response_model=s.TaskDetail)
def task(task_id: str, db: Session = Db, me: User = Me):
    return service.get_task(db, me, task_id)


@router.patch("/tasks/{task_id}/status", response_model=s.TaskDetail)
def patch_task(task_id: str, body: s.TaskChange, db: Session = Db, me: User = Me):
    return service.update_task(db, me, task_id, body)


@router.post("/tasks/{task_id}/comments", response_model=s.TaskDetail, status_code=status.HTTP_201_CREATED)
def post_comment(task_id: str, body: s.CommentInput, db: Session = Db, me: User = Me):
    return service.add_comment(db, me, task_id, body.text)


@router.post("/tasks/{task_id}/submissions", response_model=s.TaskDetail, status_code=status.HTTP_201_CREATED)
def post_submission(task_id: str, body: s.SubmissionInput, db: Session = Db, me: User = Me):
    return service.submit_task(db, me, task_id, body)


@router.get("/tasks/{task_id}/submissions", response_model=list[s.TaskSubmission])
def get_submissions(task_id: str, db: Session = Db, me: User = Me):
    return service.list_submissions(db, me, task_id)


@router.get("/milestones", response_model=list[s.Milestone])
def milestones(db: Session = Db, me: User = Me):
    return service.list_milestones(db, me)


@router.get("/progress/weekly", response_model=list[s.WeeklyProgress])
def weekly(db: Session = Db, me: User = Me):
    return service.list_weekly(db, me)


@router.post("/progress/weekly", response_model=s.WeeklyProgress, status_code=status.HTTP_201_CREATED)
def post_weekly(body: s.WeeklyProgressInput, db: Session = Db, me: User = Me):
    return service.submit_weekly(db, me, body)


@router.get("/progress/monthly", response_model=list[s.MonthlyProgress])
def monthly(db: Session = Db, me: User = Me):
    return service.monthly(db, me)


@router.get("/events", response_model=list[s.StudentEvent])
def events(db: Session = Db, me: User = Me):
    return service.list_events(db, me)


@router.get("/events/{event_id}", response_model=s.StudentEvent)
def event(event_id: str, db: Session = Db, me: User = Me):
    return service.get_event(db, me, event_id)


@router.post("/events/{event_id}/register", response_model=s.StudentEvent)
def register(event_id: str, body: s.EventResponse, db: Session = Db, me: User = Me):
    return service.respond_to_event(db, me, event_id, body)


@router.get("/notifications", response_model=list[s.PortalNotification])
def notifications(db: Session = Db, me: User = Me):
    return service.list_notifications(db, me)


@router.post("/notifications/read-all", status_code=status.HTTP_204_NO_CONTENT)
def read_all(db: Session = Db, me: User = Me):
    service.mark_all_read(db, me)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.patch("/notifications/{notification_id}/read", response_model=s.PortalNotification)
def read_one(notification_id: str, db: Session = Db, me: User = Me):
    return service.mark_read(db, me, notification_id)


@router.get("/reports", response_model=s.StudentReport)
def reports(db: Session = Db, me: User = Me):
    return service.report(db, me)


@router.get("/achievements", response_model=list[s.StudentAchievement])
def achievements(db: Session = Db, me: User = Me):
    return service.list_achievements(db, me)


@router.post("/files", response_model=s.UploadedFile, status_code=status.HTTP_201_CREATED)
def upload(file: UploadFile, db: Session = Db, me: User = Me):
    row = files.save_upload(db, me, file)
    return s.UploadedFile(id=row.id, name=row.filename, size=row.size, link=files.file_link(row))
