"""add satellite_observations and farm_alerts tables for Digital Twin

Revision ID: 20260825_digital_twin
Revises: 20260824_market_details
Create Date: 2026-08-25 00:00:00.000000

"""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op

revision = "20260825_digital_twin"
down_revision = "20260824_market_details"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "satellite_observations",
        sa.Column("id", sa.dialects.postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("farm_id", sa.dialects.postgresql.UUID(as_uuid=True), sa.ForeignKey("farms.id", ondelete="CASCADE"), nullable=False, index=True),
        sa.Column("latitude", sa.Numeric(9, 6), nullable=False),
        sa.Column("longitude", sa.Numeric(9, 6), nullable=False),
        sa.Column("ndvi", sa.Numeric(5, 3), nullable=True),
        sa.Column("ndwi", sa.Numeric(5, 3), nullable=True),
        sa.Column("label", sa.String(50), nullable=True),
        sa.Column("cloud_coverage", sa.Numeric(5, 2), nullable=True),
        sa.Column("observation_date", sa.DateTime(timezone=True), nullable=False),
        sa.Column("source", sa.String(100), nullable=False, server_default="copernicus-sentinel2"),
    )
    op.create_index("ix_satellite_farm_date", "satellite_observations", ["farm_id", "observation_date"])

    op.create_table(
        "farm_alerts",
        sa.Column("id", sa.dialects.postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("farm_id", sa.dialects.postgresql.UUID(as_uuid=True), sa.ForeignKey("farms.id", ondelete="CASCADE"), nullable=False, index=True),
        sa.Column("alert_type", sa.String(50), nullable=False),
        sa.Column("severity", sa.String(20), nullable=False, server_default="info"),
        sa.Column("title", sa.String(255), nullable=False),
        sa.Column("message", sa.Text, nullable=False),
        sa.Column("data_json", sa.dialects.postgresql.JSONB, nullable=True),
        sa.Column("acknowledged_at", sa.DateTime(timezone=True), nullable=True),
    )


def downgrade() -> None:
    op.drop_table("farm_alerts")
    op.drop_index("ix_satellite_farm_date", table_name="satellite_observations")
    op.drop_table("satellite_observations")
