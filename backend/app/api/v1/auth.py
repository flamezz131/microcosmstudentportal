from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import current_user
from app.core.security import create_access_token, hash_password, verify_password
from app.models import User
from app.schemas.base import CamelModel

router = APIRouter(prefix="/auth", tags=["auth"])

# A real bcrypt hash of a random password. Used so a wrong email takes as long as a wrong password.
_DUMMY_HASH = hash_password("not-a-real-password")


class LoginInput(BaseModel):
    email: str
    password: str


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
    if not user or not ok or not user.is_active:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Email or password is wrong.")
    return TokenOut(access_token=create_access_token(user.id, user.role), user=_user_out(user))


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(current_user)):
    return _user_out(user)
