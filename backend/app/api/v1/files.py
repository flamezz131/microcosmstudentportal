from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import current_user
from app.models import StoredFile, User
from app.services import files

router = APIRouter(prefix="/files", tags=["files"])


@router.get("/{file_id}")
def download(file_id: str, db: Session = Depends(get_db), user: User = Depends(current_user)):
    row = db.get(StoredFile, file_id)
    # Same answer for "missing" and "not yours", so ids cannot be probed.
    if row is None or not files.can_read(db, user, row):
        raise HTTPException(404, "File not found")
    path = files.upload_root() / row.storage_name
    if not path.is_file():
        raise HTTPException(404, "File not found")
    return FileResponse(
        path, media_type=row.content_type, filename=row.filename, content_disposition_type="attachment",
        headers={"X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store"},
    )  # fmt: skip
