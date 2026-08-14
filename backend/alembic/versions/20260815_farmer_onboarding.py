"""farmer onboarding schema

Revision ID: 20260815_farmer_onboarding
Revises: 20260814_farms_partial_unique
Create Date: 2026-08-15 00:00:00.000000

"""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision = "20260815_farmer_onboarding"
down_revision = "20260814_farms_partial_unique"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("farmer_profiles", sa.Column("hobli", sa.String(length=100), nullable=True))
    op.add_column("farmer_profiles", sa.Column("latitude", sa.Numeric(precision=9, scale=6), nullable=True))
    op.add_column("farmer_profiles", sa.Column("longitude", sa.Numeric(precision=9, scale=6), nullable=True))
    op.add_column(
        "farmer_profiles",
        sa.Column("onboarding_completed_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.add_column("farmer_profiles", sa.Column("season_phase", sa.String(length=20), nullable=True))
    op.add_column("farmer_profiles", sa.Column("has_sown_this_season", sa.Boolean(), nullable=True))
    op.add_column("farmer_profiles", sa.Column("previous_season_crop", sa.String(length=100), nullable=True))
    op.add_column("farmer_profiles", sa.Column("season_before_crop", sa.String(length=100), nullable=True))

    op.add_column("farms", sa.Column("hobli", sa.String(length=100), nullable=True))
    op.add_column("farms", sa.Column("ownership_type", sa.String(length=20), nullable=True))
    op.add_column("farms", sa.Column("plot_count", sa.Integer(), nullable=True))

    op.create_table(
        "farm_plots",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("farm_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("plot_number", sa.Integer(), nullable=False),
        sa.Column("label", sa.String(length=100), nullable=True),
        sa.Column("area", sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column("unit", sa.String(length=20), nullable=True),
        sa.Column("soil_type", sa.String(length=100), nullable=True),
        sa.Column("water_source", sa.String(length=100), nullable=True),
        sa.Column("irrigation", sa.String(length=100), nullable=True),
        sa.ForeignKeyConstraint(["farm_id"], ["farms.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_farm_plots_farm_id"), "farm_plots", ["farm_id"], unique=False)

    op.create_table(
        "farm_season_crops",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("farm_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("crop", sa.String(length=100), nullable=False),
        sa.Column("crop_age_band", sa.String(length=30), nullable=True),
        sa.Column("crop_condition", sa.String(length=30), nullable=True),
        sa.ForeignKeyConstraint(["farm_id"], ["farms.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("farm_id", name="uq_farm_season_crops_farm_id"),
    )
    op.create_index(op.f("ix_farm_season_crops_farm_id"), "farm_season_crops", ["farm_id"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_farm_season_crops_farm_id"), table_name="farm_season_crops")
    op.drop_table("farm_season_crops")
    op.drop_index(op.f("ix_farm_plots_farm_id"), table_name="farm_plots")
    op.drop_table("farm_plots")

    op.drop_column("farms", "plot_count")
    op.drop_column("farms", "ownership_type")
    op.drop_column("farms", "hobli")

    op.drop_column("farmer_profiles", "season_before_crop")
    op.drop_column("farmer_profiles", "previous_season_crop")
    op.drop_column("farmer_profiles", "has_sown_this_season")
    op.drop_column("farmer_profiles", "season_phase")
    op.drop_column("farmer_profiles", "onboarding_completed_at")
    op.drop_column("farmer_profiles", "longitude")
    op.drop_column("farmer_profiles", "latitude")
    op.drop_column("farmer_profiles", "hobli")
