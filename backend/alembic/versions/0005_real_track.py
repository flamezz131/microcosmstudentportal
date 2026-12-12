"""student mentors who also lead, and events for chosen teams

Revision ID: 0005
Revises: 0004
Create Date: 2026-12-12
"""
import sqlalchemy as sa
from alembic import op

revision = "0005"
down_revision = "0004"
branch_labels = None
depends_on = None


def upgrade() -> None:
    with op.batch_alter_table("project_members") as b:
        b.add_column(sa.Column("is_mentor", sa.Boolean(), nullable=False, server_default=sa.false()))
    with op.batch_alter_table("events") as b:
        b.add_column(sa.Column("project_ids", sa.JSON(), nullable=False, server_default="[]"))
        b.add_column(sa.Column("created_by", sa.String(36), nullable=True))


def downgrade() -> None:
    with op.batch_alter_table("events") as b:
        b.drop_column("created_by")
        b.drop_column("project_ids")
    with op.batch_alter_table("project_members") as b:
        b.drop_column("is_mentor")
