"""
Evidence file storage. Safety rules:
- only a short list of file types, checked by extension AND by the first bytes of the file
- a size limit
- files are stored under a random name; the student's file name is never used as a path
- only the owner, the lead or a mentor of a project they are in, or an admin can download
- downloads are sent as attachments with nosniff, so a browser never runs them
"""

import re
import uuid
from pathlib import Path

from fastapi import HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models import ProjectMember, StoredFile, User
from app.modules.tracker import access

ALLOWED = {
    ".pdf": ("application/pdf", b"%PDF"),
    ".png": ("image/png", b"\x89PNG\r\n\x1a\n"),
    ".jpg": ("image/jpeg", b"\xff\xd8\xff"),
    ".jpeg": ("image/jpeg", b"\xff\xd8\xff"),
    ".webp": ("image/webp", b"RIFF"),
    ".docx": ("application/vnd.openxmlformats-officedocument.wordprocessingml.document", b"PK\x03\x04"),
    ".xlsx": ("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", b"PK\x03\x04"),
    ".pptx": ("application/vnd.openxmlformats-officedocument.presentationml.presentation", b"PK\x03\x04"),
    ".txt": ("text/plain", b""),
    ".csv": ("text/csv", b""),
}
FILE_LINK = re.compile(r"^portal-file:([0-9a-f-]{36})/.{1,200}$")


def upload_root() -> Path:
    root = Path(get_settings().upload_dir)
    root.mkdir(parents=True, exist_ok=True)
    return root


def safe_name(name: str) -> str:
    name = Path(name.replace("\\", "/")).name
    name = re.sub(r"[^\w.\- ()]", "_", name).strip(" .")
    return name[:120] or "file"


def save_upload(db: Session, user: User, upload: UploadFile) -> StoredFile:
    name = safe_name(upload.filename or "file")
    ext = Path(name).suffix.lower()
    if ext not in ALLOWED:
        raise HTTPException(422, "This file type is not allowed. Use PDF, image, Word, Excel, PowerPoint, text or CSV.")
    limit = get_settings().max_upload_mb * 1024 * 1024
    data = upload.file.read(limit + 1)
    if len(data) > limit:
        raise HTTPException(413, f"The file is too big. The limit is {get_settings().max_upload_mb} MB.")
    if not data:
        raise HTTPException(422, "The file is empty.")
    content_type, magic = ALLOWED[ext]
    if not data.startswith(magic):
        raise HTTPException(422, "The file content does not match its type.")
    if ext in (".txt", ".csv") and b"\x00" in data:
        raise HTTPException(422, "The file content does not match its type.")
    storage_name = uuid.uuid4().hex
    (upload_root() / storage_name).write_bytes(data)
    row = StoredFile(owner_id=user.id, filename=name, content_type=content_type, size=len(data), storage_name=storage_name)
    db.add(row)
    db.commit()
    return row


def file_link(row: StoredFile) -> str:
    return f"portal-file:{row.id}/{row.filename}"


def check_file_link(db: Session, user: User, link: str) -> bool:
    """True when `link` is an attached-file link that points at one of the student's own files."""
    m = FILE_LINK.match(link)
    if not m:
        return False
    row = db.get(StoredFile, m.group(1))
    return row is not None and row.owner_id == user.id


def can_read(db: Session, user: User, row: StoredFile) -> bool:
    if user.id == row.owner_id or access.is_admin(user):
        return True
    full = [pid for pid, role in access.project_roles(db, user).items() if role in access.FULL]
    return db.scalar(select(ProjectMember.user_id).where(ProjectMember.user_id == row.owner_id, ProjectMember.project_id.in_(full)).limit(1)) is not None
