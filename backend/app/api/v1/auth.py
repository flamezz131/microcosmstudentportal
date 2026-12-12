from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import current_user
from app.core.security import create_access_token, hash_password, verify_password
from app.models import User
from app.modules.tracker import access
from app.modules.tracker.people import check_domain, email_taken, new_account
from app.modules.tracker.schemas import RegisterInput
from app.modules.tracker.team import admins
from app.services.activity import log, notify_all
from app.schemas.base import CamelModel

router = APIRouter(prefix="/auth", tags=["auth"])

# A real bcrypt hash of a random password. Used so a wrong email takes as long as a wrong password.
_DUMMY_HASH = hash_password("not-a-real-password")


class LoginInput(BaseModel):
    email: str
    password: str
    portal: Literal["student", "mentor", "admin"] = "student"


class UserOut(CamelModel):
    id: str
    email: str
    name: str
    role: str


class TokenOut(CamelModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


def _user_out(u: User) -> UserOut:
    return UserOut(id=u.id, email=u.email, name=u.full_name, role=u.role)


@router.post("/login", response_model=TokenOut)
def login(body: LoginInput, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == body.email.strip().lower()))
    ok = verify_password(body.password, user.password_hash if user else _DUMMY_HASH)
    # A right password on the wrong portal gets the same answer as a wrong password, so the student
    # sign-in never reveals that an account belongs to a mentor or an admin.
    if user and ok and not access.may_enter(db, user, body.portal):
        ok = False
    if user and ok and user.status == "pending":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Your account is waiting for approval. You can sign in once an admin approves it.")
    if not user or not ok or not user.is_active:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Email or password is wrong.")
    return TokenOut(access_token=create_access_token(user.id, user.role, body.portal), user=_user_out(user))


@router.post("/register", status_code=status.HTTP_202_ACCEPTED)
def register(body: RegisterInput, db: Session = Depends(get_db)) -> dict[str, str]:
    """A student asks for an account. It stays pending until an admin approves it."""
    check_domain(body.email)
    if email_taken(db, body.email):
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email already exists.")
    user = new_account(db, name=body.name, email=body.email, role="student", password=body.password, status="pending", roll_number=body.roll_number, department=body.department, year=body.year, skills=body.skills)
    notify_all(db, admins(db), "account_pending", "Account waiting for approval", f"{user.full_name} registered as a student.", "/people/approvals")
    log(db, user, "register", "account", user.id, f"{user.full_name} registered as a student")
    db.commit()
    return {"status": "pending"}


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(current_user)):
    return _user_out(user)
