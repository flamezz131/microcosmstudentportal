from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import PyJWTError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import decode_access_token
from app.models import User

bearer = HTTPBearer(auto_error=False)


def current_user(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> User:
    """The signed-in user, taken only from the token. Never from the URL or body."""
    if creds is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Please sign in.")
    try:
        data = decode_access_token(creds.credentials)
    except PyJWTError:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Please sign in again.") from None
    user = db.get(User, data.get("sub"))
    if user is None or not user.is_active:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Please sign in again.")
    # Mentor and admin rights need a token from that portal's own sign-in, even for someone who has both.
    user.portal = data.get("portal", "student")
    if user.role != user.portal and not (user.portal == "mentor" and user.role in ("student", "admin")):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Please sign in again.")
    return user


def current_student(user: User = Depends(current_user)) -> User:
    """Only students may use /student routes."""
    if user.role != "student":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "This area is for students.")
    return user
