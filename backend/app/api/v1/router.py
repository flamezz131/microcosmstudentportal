from fastapi import APIRouter

from app.api.v1 import auth, files
from app.modules.student.router import router as student_router
from app.modules.tracker import events, insight, people, projects, reports, team, work

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(files.router)
api_router.include_router(student_router)
# The shared tracker: every portal uses it, each person within their own scope (tracker/access.py).
for module in (projects, work, team, reports, events, people, insight):
    api_router.include_router(module.router)
