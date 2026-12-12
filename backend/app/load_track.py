"""
Loads the real Amplified Track data (data/amplified_track.json): students, mentors, projects, teams.

    python -m app.load_track             add what is missing; edits made in the portal are kept
    python -m app.load_track --if-empty  only when the database has no users yet (npm run portal uses this)

Accounts start with placeholder @kct.ac.in emails that an admin can correct on the People page.
With DEMO_MODE=true everyone gets the sample password, for trying the portal on a developer computer.
Otherwise each account gets its own random password, written once to initial-logins.csv.
"""

import csv
import json
import secrets
import sys
from datetime import date
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import hash_password
from app.models import Project, ProjectMember, StudentProfile, User
from app.modules.tracker import access
from app.seed import DEMO_PASSWORD
from app.services.activity import log

DATA = Path(__file__).resolve().parent.parent / "data" / "amplified_track.json"
LOGINS = DATA.parent.parent / "initial-logins.csv"


def load_track(db: Session, data: dict, shared_password: str | None) -> list[tuple[str, str, str]]:
    """Returns (name, email, password) for each account that was created."""
    domain = get_settings().email_domain or "kct.ac.in"
    made: list[tuple[str, str, str]] = []
    shared_hash = hash_password(shared_password) if shared_password else None

    def account(name: str, local: str, role: str, **profile) -> User:
        email = f"{local.lower()}@{domain}"
        user = db.scalar(select(User).where(User.email == email))
        if user is None and profile.get("roll_number"):  # the email may have been corrected since
            user = db.scalar(select(User).join(StudentProfile, StudentProfile.user_id == User.id).where(StudentProfile.roll_number == profile["roll_number"]))
        if user is None and role != "student":
            user = db.scalar(select(User).where(User.role != "student", User.full_name == name))
        if user is None:
            password = shared_password or secrets.token_urlsafe(9)
            user = User(email=email, password_hash=shared_hash or hash_password(password), role=role, full_name=name)
            db.add(user)
            db.flush()
            db.add(StudentProfile(user_id=user.id, **profile))
            made.append((name, email, password))
        elif role == "admin" and user.role != "admin":  # someone who was listed as a mentor only
            user.role = "admin"
        details = db.get(StudentProfile, user.id)
        if details and profile.get("headline") and not details.headline:
            details.headline = profile["headline"]
        return user

    # An admin can be listed as a mentor too: it is one account, and both portals open for it.
    admins = [account(a["name"], a["email"], "admin", headline=a.get("title", "")) for a in data["admins"]]
    mentors = {m["name"]: account(m["name"], m["email"], "mentor", headline=m.get("title", "")) for m in data["mentors"]}
    students = {
        roll: account(name, roll, "student", roll_number=roll, department=data["departments"][roll[2:5]], year=data["years"][roll[:2]])
        for roll, name in data["students"].items()
    }

    for item in data["projects"]:
        if db.get(Project, item["id"]) is not None:
            continue
        # The semester has not started: "Planning" until an admin starts it with the real dates.
        db.add(Project(id=item["id"], title=item["title"], description=item["description"], status="Planning", start_date=date.today(), objectives=[]))
        db.flush()
        lead = item["lead"]
        for roll in dict.fromkeys([*([lead] if lead else []), *item["students"]]):
            leads = roll == lead
            db.add(ProjectMember(
                project_id=item["id"], user_id=students[roll].id, team_role="lead" if leads else "member",
                is_mentor=leads and roll in data["studentMentors"], member_role="Team lead" if leads else "Member",
            ))  # fmt: skip
        for name in item["mentors"]:
            db.add(ProjectMember(project_id=item["id"], user_id=mentors[name].id, team_role="mentor", member_role="Staff mentor"))
        access.sync_mentor_assignments(db, item["id"])
        if admins:
            log(db, admins[0], "create", "project", item["id"], f"Loaded the project “{item['title']}” from the Amplified Track list", item["id"])
    db.commit()
    return made


def main() -> None:
    from app.core.database import SessionLocal

    demo = get_settings().demo_mode
    with SessionLocal() as db:
        if "--if-empty" in sys.argv and db.scalar(select(User.id).limit(1)):
            return
        made = load_track(db, json.loads(DATA.read_text(encoding="utf-8")), DEMO_PASSWORD if demo else None)
    print(f"Amplified Track loaded: {len(made)} new accounts.")
    if demo:
        print(f"Sample password for every account: {DEMO_PASSWORD}")
    elif made:
        with LOGINS.open("w", newline="", encoding="utf-8") as f:
            csv.writer(f).writerows([("name", "email", "temporary password"), *made])
        print(f"Temporary passwords are in {LOGINS}. Hand them out, then delete the file.")


if __name__ == "__main__":
    main()
