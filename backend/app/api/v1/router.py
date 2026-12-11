from fastapi import APIRouter

from app.api.v1 import auth, files
from app.modules.student.router import router as student_router

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(files.router)
api_router.include_router(student_router)
# Developer 2 adds the mentor, admin and events routers here.
