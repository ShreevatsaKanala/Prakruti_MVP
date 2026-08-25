"""add Agmarknet detail columns to market_prices

min_price / max_price / variety / grade / price_date come from the
data.gov.in mandi datasets (current-daily + variety-wise).

Revision ID: 20260824_market_details
Revises: 20260820_diagnosis_llm
Create Date: 2026-08-24 00:00:00.000000

"""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op

revision = "20260824_market_details"
down_revision = "20260820_diagnosis_llm"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("market_prices", sa.Column("min_price", sa.Numeric(12, 2), nullable=True))
    op.add_column("market_prices", sa.Column("max_price", sa.Numeric(12, 2), nullable=True))
    op.add_column("market_prices", sa.Column("variety", sa.String(length=100), nullable=True))
    op.add_column("market_prices", sa.Column("grade", sa.String(length=100), nullable=True))
    op.add_column("market_prices", sa.Column("price_date", sa.DateTime(timezone=True), nullable=True))


def downgrade() -> None:
    op.drop_column("market_prices", "price_date")
    op.drop_column("market_prices", "grade")
    op.drop_column("market_prices", "variety")
    op.drop_column("market_prices", "max_price")
    op.drop_column("market_prices", "min_price")
