"""user persistence tables for dealer tier, diagnosis, credit loan

Revision ID: 20260817_user_persistence
Revises: 20260816_weather_extended
Create Date: 2026-08-17 00:00:00.000000

"""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision = "20260817_user_persistence"
down_revision = "20260816_weather_extended"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "farmer_profiles",
        sa.Column("subscription_tier", sa.String(length=20), nullable=False, server_default="free"),
    )

    op.create_table(
        "dealer_profiles",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("phone", sa.String(length=20), nullable=False),
        sa.Column("tier", sa.String(length=20), nullable=False, server_default="bronze"),
        sa.Column("pro_subscribed", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_dealer_profiles")),
        sa.UniqueConstraint("phone", name=op.f("uq_dealer_profiles_phone")),
    )
    op.create_index(op.f("ix_dealer_profiles_created_at"), "dealer_profiles", ["created_at"], unique=False)
    op.create_index(op.f("ix_dealer_profiles_updated_at"), "dealer_profiles", ["updated_at"], unique=False)

    op.create_table(
        "crop_diagnosis_reports",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("farm_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("farm_name", sa.String(length=255), nullable=False),
        sa.Column("issue", sa.String(length=500), nullable=False),
        sa.Column("observation", sa.Text(), nullable=False),
        sa.ForeignKeyConstraint(["farm_id"], ["farms.id"], name=op.f("fk_crop_diagnosis_reports_farm_id_farms"), ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], name=op.f("fk_crop_diagnosis_reports_user_id_users"), ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_crop_diagnosis_reports")),
    )
    op.create_index(op.f("ix_crop_diagnosis_reports_created_at"), "crop_diagnosis_reports", ["created_at"], unique=False)
    op.create_index(op.f("ix_crop_diagnosis_reports_user_id"), "crop_diagnosis_reports", ["user_id"], unique=False)
    op.create_index(op.f("ix_crop_diagnosis_reports_updated_at"), "crop_diagnosis_reports", ["updated_at"], unique=False)

    op.create_table(
        "credit_loan_applications",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("state", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], name=op.f("fk_credit_loan_applications_user_id_users"), ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_credit_loan_applications")),
        sa.UniqueConstraint("user_id", name=op.f("uq_credit_loan_applications_user_id")),
    )
    op.create_index(op.f("ix_credit_loan_applications_created_at"), "credit_loan_applications", ["created_at"], unique=False)
    op.create_index(op.f("ix_credit_loan_applications_updated_at"), "credit_loan_applications", ["updated_at"], unique=False)
    op.create_index(op.f("ix_credit_loan_applications_user_id"), "credit_loan_applications", ["user_id"], unique=False)


def downgrade() -> None:
    op.drop_table("credit_loan_applications")
    op.drop_table("crop_diagnosis_reports")
    op.drop_table("dealer_profiles")
    op.drop_column("farmer_profiles", "subscription_tier")
