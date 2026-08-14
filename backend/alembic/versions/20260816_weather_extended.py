"""weather extended cache

Revision ID: 20260816_weather_extended
Revises: 20260815_farmer_onboarding
Create Date: 2026-08-16 00:00:00.000000

"""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op

revision = "20260816_weather_extended"
down_revision = "20260815_farmer_onboarding"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("weather_cache", sa.Column("extended_data", sa.JSON(), nullable=True))


def downgrade() -> None:
    op.drop_column("weather_cache", "extended_data")
