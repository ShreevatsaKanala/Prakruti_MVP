"""farms partial unique index for soft delete

Revision ID: 20260814_farms_partial_unique
Revises: 20260808_auth_schema
Create Date: 2026-08-14 00:00:00.000000

"""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op

revision = "20260814_farms_partial_unique"
down_revision = "20260808_auth_schema"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.drop_constraint("uq_farms_user_id_farm_name", "farms", type_="unique")
    op.create_index(
        "uq_farms_user_id_farm_name_active",
        "farms",
        ["user_id", "farm_name"],
        unique=True,
        postgresql_where=sa.text("deleted_at IS NULL"),
    )


def downgrade() -> None:
    op.drop_index("uq_farms_user_id_farm_name_active", table_name="farms")
    op.create_unique_constraint("uq_farms_user_id_farm_name", "farms", ["user_id", "farm_name"])
