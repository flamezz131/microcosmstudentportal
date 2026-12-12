"""three portals: student, mentor and admin accounts, with a role for each person in each project

Revision ID: 0004
Revises: 0003
Create Date: 2026-12-12
"""
import sqlalchemy as sa
from alembic import op

revision = "0004"
down_revision = "0003"
branch_labels = None
depends_on = None


def upgrade() -> None:
    with op.batch_alter_table("project_members") as b:
        b.add_column(sa.Column("team_role", sa.String(10), nullable=False, server_default="member"))
    op.execute("UPDATE project_members SET team_role = 'mentor' WHERE user_id IN (SELECT id FROM users WHERE role = 'mentor')")
    op.execute("UPDATE project_members SET team_role = 'lead' WHERE user_id IN (SELECT id FROM users WHERE role = 'leader')")
    # Leaders are students who lead a project; managers become admins. PostgreSQL keeps the two unused enum values.
    op.execute("UPDATE users SET role = 'student' WHERE role = 'leader'")
    op.execute("UPDATE users SET role = 'admin' WHERE role = 'manager'")
    # Links no longer name a portal, because one person can use two.
    for base in ("/student", "/leader", "/mentor", "/admin"):
        op.execute(f"UPDATE notifications SET link = substr(link, {len(base) + 1}) WHERE link LIKE '{base}/%'")
    op.create_table(
        "project_reports",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("project_id", sa.String(80), sa.ForeignKey("projects.id", ondelete="CASCADE"), nullable=False),
        sa.Column("author_id", sa.String(36), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("week_start", sa.Date(), nullable=False),
        sa.Column("completed", sa.Text(), nullable=False),
        sa.Column("challenges", sa.Text(), nullable=False),
        sa.Column("next_plan", sa.Text(), nullable=False),
        sa.Column("links", sa.JSON(), nullable=False),
        sa.Column("numbers", sa.JSON(), nullable=False),
        sa.Column("submitted_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("feedback", sa.Text(), nullable=False),
        sa.Column("reviewer_id", sa.String(36), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("reviewed_at", sa.DateTime(timezone=True), nullable=True),
        sa.UniqueConstraint("project_id", "week_start", name="uq_project_report_week"),
    )
    op.create_index("ix_project_reports_project_id", "project_reports", ["project_id"])


def downgrade() -> None:
    op.drop_table("project_reports")
    op.execute("UPDATE notifications SET link = '/student' || link WHERE link IS NOT NULL")
    with op.batch_alter_table("project_members") as b:
        b.drop_column("team_role")
