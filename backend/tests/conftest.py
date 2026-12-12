import os
import tempfile

os.environ["JWT_SECRET"] = "test-only-secret-that-is-long-enough-0123456789"
os.environ["DATABASE_URL"] = "sqlite://"
os.environ["EMAIL_DOMAIN"] = ""  # the demo accounts use example.edu
os.environ["UPLOAD_DIR"] = tempfile.mkdtemp(prefix="portal-test-uploads-")

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.database import Base, get_db
from app.main import app
from app.seed import DEMO_PASSWORD, seed_demo


@pytest.fixture()
def client():
    """A fresh in-memory database with the demo data for every test."""
    url = os.environ.get("TEST_DATABASE_URL")  # set it to run the same tests on PostgreSQL
    if url:
        engine = create_engine(url)
        Base.metadata.drop_all(engine)
    else:
        engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
    with Session() as db:
        seed_demo(db)

    def override():
        db = Session()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


def login(client: TestClient, email: str, portal: str | None = None) -> dict:
    portal = portal or ("admin" if email.startswith("admin") else "mentor" if email.startswith(("mentor", "avp")) else "student")
    r = client.post("/api/v1/auth/login", json={"email": email, "password": DEMO_PASSWORD, "portal": portal})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['accessToken']}"}


@pytest.fixture()
def auth(client):
    return login(client, "demo.student@example.edu")


@pytest.fixture()
def task_id(client, auth):
    """Look a seeded task up by its title (ids are random UUIDs)."""

    def find(title: str) -> str:
        tasks = client.get("/api/v1/student/tasks", headers=auth).json()
        return next(t["id"] for t in tasks if t["title"] == title)

    return find
