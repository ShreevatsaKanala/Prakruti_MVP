"""add LLM analysis columns to crop diagnosis reports

Revision ID: 20260820_diagnosis_llm
Revises: 20260817_user_persistence
Create Date: 2026-08-20 00:00:00.000000

"""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision = "20260820_diagnosis_llm"
down_revision = "20260817_user_persistence"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("crop_diagnosis_reports", sa.Column("analysis", sa.Text(), nullable=True))
    op.add_column("crop_diagnosis_reports", sa.Column("recommendations", sa.Text(), nullable=True))
    op.add_column("crop_diagnosis_reports", sa.Column("confidence", sa.String(length=20), nullable=True))
    op.add_column("crop_diagnosis_reports", sa.Column("analysis_source", sa.String(length=20), nullable=True))
    op.alter_column(
        "conversations",
        "farm_id",
        existing_type=postgresql.UUID(as_uuid=True),
        nullable=True,
    )
    op.add_column("conversations", sa.Column("title", sa.String(length=255), nullable=True))


def downgrade() -> None:
    op.drop_column("conversations", "title")
    op.alter_column(
        "conversations",
        "farm_id",
        existing_type=postgresql.UUID(as_uuid=True),
        nullable=False,
    )
    op.drop_column("crop_diagnosis_reports", "analysis_source")
    op.drop_column("crop_diagnosis_reports", "confidence")
    op.drop_column("crop_diagnosis_reports", "recommendations")
    op.drop_column("crop_diagnosis_reports", "analysis")