"""project tracker: leader and manager roles, deliverables, weekly plans, documents, blockers, meetings

Revision ID: 0003
Revises: 0002
Create Date: 2026-12-12
"""
import sqlalchemy as sa
from alembic import op

revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None

# SQLite does not name this old constraint, so it needs a rule to find it. PostgreSQL named it itself.
NAMES = {"uq": "uq_%(table_name)s_%(column_0_name)s"}


def ts(name: str, nullable: bool = False) -> sa.Column:
    return sa.Column(name, sa.DateTime(timezone=True), nullable=nullable)


def key() -> sa.Column:
    return sa.Column("id", sa.String(36), primary_key=True)


def ref(name: str, target: str, size: int = 36, nullable: bool = False, ondelete: str | None = "CASCADE") -> sa.Column:
    return sa.Column(name, sa.String(size), sa.ForeignKey(target, ondelete=ondelete), nullable=nullable)


def index(table: str, *columns: str) -> None:
    for c in columns:
        op.create_index(f"ix_{table}_{c}", table, [c])


def upgrade() -> None:
    pg = op.get_bind().dialect.name == "postgresql"
    if pg:
        # A new enum value cannot be used in the transaction that adds it, so add both outside of it.
        with op.get_context().autocommit_block():
            op.execute("ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'manager'")
            op.execute("ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'leader'")

    with op.batch_alter_table("users") as b:
        b.add_column(sa.Column("status", sa.String(20), nullable=False, server_default="active"))
    op.execute("UPDATE users SET status = 'deactivated' WHERE NOT is_active")
    with op.batch_alter_table("student_profiles") as b:
        b.add_column(sa.Column("photo_file_id", sa.String(36), nullable=True))
    with op.batch_alter_table("projects") as b:
        b.add_column(sa.Column("end_date", sa.Date(), nullable=True))
        b.add_column(sa.Column("repo_url", sa.String(300), nullable=False, server_default=""))
        b.add_column(sa.Column("final_evaluation", sa.Text(), nullable=False, server_default=""))
        b.add_column(ts("completed_at", True))
        b.add_column(ts("archived_at", True))
    with op.batch_alter_table("tasks") as b:
        b.add_column(sa.Column("group_id", sa.String(36), nullable=True))
        b.add_column(sa.Column("review_stage", sa.String(10), nullable=True))
    index("tasks", "group_id")
    # Work handed in before leaders existed was waiting for the mentor.
    op.execute("UPDATE tasks SET review_stage = 'mentor' WHERE status = 'submitted'")
    with op.batch_alter_table("reviews") as b:
        b.add_column(sa.Column("stage", sa.String(10), nullable=False, server_default="mentor"))
        b.add_column(sa.Column("scores", sa.JSON(), nullable=False, server_default="{}"))
    with op.batch_alter_table("notifications") as b:
        b.add_column(sa.Column("dedupe_key", sa.String(120), nullable=True))
        b.create_unique_constraint("uq_notification_dedupe", ["user_id", "dedupe_key"])
    with op.batch_alter_table("audit_logs") as b:
        b.add_column(sa.Column("project_id", sa.String(80), nullable=True))
    index("audit_logs", "project_id")
    with op.batch_alter_table("progress_entries", naming_convention=NAMES) as b:
        b.drop_constraint("progress_entries_student_id_week_start_key" if pg else "uq_progress_entries_student_id", type_="unique")
        b.add_column(sa.Column("project_id", sa.String(80), nullable=True))
        b.create_foreign_key("fk_progress_project", "projects", ["project_id"], ["id"], ondelete="SET NULL")
        b.create_unique_constraint("uq_progress_student_week_project", ["student_id", "week_start", "project_id"])
    index("progress_entries", "project_id")

    op.create_table(
        "deliverables", key(), ref("project_id", "projects.id", 80), sa.Column("title", sa.String(200), nullable=False),
        sa.Column("description", sa.Text(), nullable=False), sa.Column("due_date", sa.Date(), nullable=False), ts("approved_at", True),
    )  # fmt: skip
    op.create_table(
        "weekly_plans", key(), ref("project_id", "projects.id", 80), sa.Column("week_start", sa.Date(), nullable=False), sa.Column("objectives", sa.JSON(), nullable=False),
        sa.Column("expected_outcome", sa.Text(), nullable=False), ref("updated_by", "users.id", ondelete=None), ts("updated_at"),
        sa.UniqueConstraint("project_id", "week_start", name="uq_weekly_plan"),
    )  # fmt: skip
    op.create_table(
        "weekly_feedback", key(), ref("entry_id", "progress_entries.id"), ref("author_id", "users.id", ondelete=None), sa.Column("text", sa.String(1000), nullable=False), ts("created_at"),
    )  # fmt: skip
    op.create_table(
        "documents", key(), ref("project_id", "projects.id", 80), ref("student_id", "users.id"), ref("deliverable_id", "deliverables.id", nullable=True, ondelete="SET NULL"),
        sa.Column("title", sa.String(200), nullable=False), sa.Column("kind", sa.String(30), nullable=False), sa.Column("period_start", sa.Date(), nullable=True),
        sa.Column("period_end", sa.Date(), nullable=True), sa.Column("status", sa.String(20), nullable=False), ts("created_at"), ts("updated_at"),
    )  # fmt: skip
    op.create_table(
        "document_versions", key(), ref("document_id", "documents.id"), sa.Column("version", sa.Integer(), nullable=False), sa.Column("note", sa.Text(), nullable=False),
        sa.Column("links", sa.JSON(), nullable=False), ts("submitted_at"), sa.UniqueConstraint("document_id", "version", name="uq_document_version"),
    )  # fmt: skip
    op.create_table(
        "document_reviews", key(), ref("document_id", "documents.id"), sa.Column("version", sa.Integer(), nullable=False), ref("reviewer_id", "users.id", ondelete=None),
        sa.Column("stage", sa.String(10), nullable=False), sa.Column("decision", sa.String(20), nullable=False), sa.Column("text", sa.Text(), nullable=False),
        sa.Column("scores", sa.JSON(), nullable=False), ts("created_at"),
    )  # fmt: skip
    op.create_table(
        "issues", key(), ref("project_id", "projects.id", 80), ref("task_id", "tasks.id", nullable=True, ondelete="SET NULL"), ref("reporter_id", "users.id", ondelete=None),
        sa.Column("kind", sa.String(20), nullable=False), sa.Column("title", sa.String(200), nullable=False), sa.Column("description", sa.Text(), nullable=False),
        sa.Column("severity", sa.String(10), nullable=False), sa.Column("status", sa.String(10), nullable=False), sa.Column("resolution", sa.Text(), nullable=False),
        ts("created_at"), ts("resolved_at", True),
    )  # fmt: skip
    op.create_table(
        "meetings", key(), ref("project_id", "projects.id", 80), sa.Column("kind", sa.String(20), nullable=False), sa.Column("title", sa.String(200), nullable=False), ts("starts_at"),
        sa.Column("location", sa.String(300), nullable=False), sa.Column("minutes", sa.Text(), nullable=False), ref("created_by", "users.id", ondelete=None), ts("created_at"),
    )  # fmt: skip
    op.create_table(
        "action_items", key(), ref("meeting_id", "meetings.id"), sa.Column("text", sa.String(300), nullable=False), ref("owner_id", "users.id", nullable=True, ondelete="SET NULL"),
        sa.Column("due_date", sa.Date(), nullable=True), sa.Column("done", sa.Boolean(), nullable=False),
    )  # fmt: skip
    index("deliverables", "project_id")
    index("weekly_plans", "project_id")
    index("weekly_feedback", "entry_id")
    index("documents", "project_id", "student_id", "status")
    index("document_versions", "document_id")
    index("document_reviews", "document_id")
    index("issues", "project_id", "reporter_id", "status")
    index("meetings", "project_id", "starts_at")
    index("action_items", "meeting_id")


def downgrade() -> None:
    pg = op.get_bind().dialect.name == "postgresql"
    for table in ("action_items", "meetings", "issues", "document_reviews", "document_versions", "documents", "weekly_feedback", "weekly_plans", "deliverables"):
        op.drop_table(table)
    # The old rule allows one update per student and week: keep the first one sent.
    op.execute("DELETE FROM progress_entries WHERE id NOT IN (SELECT MIN(id) FROM progress_entries GROUP BY student_id, week_start)")
    op.drop_index("ix_progress_entries_project_id", "progress_entries")
    with op.batch_alter_table("progress_entries") as b:
        b.drop_constraint("uq_progress_student_week_project", type_="unique")
        b.drop_constraint("fk_progress_project", type_="foreignkey")
        b.drop_column("project_id")
        b.create_unique_constraint("progress_entries_student_id_week_start_key" if pg else "uq_progress_entries_student_id", ["student_id", "week_start"])
    op.drop_index("ix_audit_logs_project_id", "audit_logs")
    with op.batch_alter_table("audit_logs") as b:
        b.drop_column("project_id")
    with op.batch_alter_table("notifications") as b:
        b.drop_constraint("uq_notification_dedupe", type_="unique")
        b.drop_column("dedupe_key")
    with op.batch_alter_table("reviews") as b:
        b.drop_column("scores")
        b.drop_column("stage")
    op.drop_index("ix_tasks_group_id", "tasks")
    with op.batch_alter_table("tasks") as b:
        b.drop_column("review_stage")
        b.drop_column("group_id")
    with op.batch_alter_table("projects") as b:
        for c in ("archived_at", "completed_at", "final_evaluation", "repo_url", "end_date"):
            b.drop_column(c)
    with op.batch_alter_table("student_profiles") as b:
        b.drop_column("photo_file_id")
    with op.batch_alter_table("users") as b:
        b.drop_column("status")
    # PostgreSQL cannot remove enum values, so the two new roles become the closest old ones.
    op.execute("UPDATE users SET role = 'admin' WHERE role = 'manager'")
    op.execute("UPDATE users SET role = 'mentor' WHERE role = 'leader'")
