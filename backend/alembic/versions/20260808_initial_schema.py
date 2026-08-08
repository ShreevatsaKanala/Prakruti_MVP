"""initial schema

Revision ID: 20260808_initial_schema
Revises: 
Create Date: 2026-08-08 00:00:00.000000

"""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision = "20260808_initial_schema"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("phone", sa.String(length=20), nullable=True),
        sa.Column("email", sa.String(length=255), nullable=True),
        sa.Column("full_name", sa.String(length=255), nullable=True),
        sa.Column("preferred_language", sa.String(length=20), nullable=False),
        sa.Column("role", sa.String(length=20), nullable=False),
        sa.Column("profile_photo", sa.String(length=500), nullable=True),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_users")),
        sa.UniqueConstraint("email", name=op.f("uq_users_email")),
        sa.UniqueConstraint("phone", name=op.f("uq_users_phone")),
    )
    op.create_index(op.f("ix_users_created_at"), "users", ["created_at"], unique=False)
    op.create_index(op.f("ix_users_deleted_at"), "users", ["deleted_at"], unique=False)
    op.create_index(op.f("ix_users_email"), "users", ["email"], unique=False)
    op.create_index(op.f("ix_users_role"), "users", ["role"], unique=False)
    op.create_index(op.f("ix_users_updated_at"), "users", ["updated_at"], unique=False)

    op.create_table(
        "farmer_profiles",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("district", sa.String(length=100), nullable=True),
        sa.Column("taluk", sa.String(length=100), nullable=True),
        sa.Column("village", sa.String(length=100), nullable=True),
        sa.Column("soil_type", sa.String(length=100), nullable=True),
        sa.Column("water_source", sa.String(length=100), nullable=True),
        sa.Column("irrigation", sa.String(length=100), nullable=True),
        sa.Column("preferred_crops", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], name=op.f("fk_farmer_profiles_user_id_users"), ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_farmer_profiles")),
        sa.UniqueConstraint("user_id", name=op.f("uq_farmer_profiles_user_id")),
    )
    op.create_index(op.f("ix_farmer_profiles_created_at"), "farmer_profiles", ["created_at"], unique=False)
    op.create_index(op.f("ix_farmer_profiles_deleted_at"), "farmer_profiles", ["deleted_at"], unique=False)
    op.create_index(op.f("ix_farmer_profiles_district"), "farmer_profiles", ["district"], unique=False)
    op.create_index(op.f("ix_farmer_profiles_taluk"), "farmer_profiles", ["taluk"], unique=False)
    op.create_index(op.f("ix_farmer_profiles_updated_at"), "farmer_profiles", ["updated_at"], unique=False)
    op.create_index(op.f("ix_farmer_profiles_user_id"), "farmer_profiles", ["user_id"], unique=False)

    op.create_table(
        "farms",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("farm_name", sa.String(length=255), nullable=False),
        sa.Column("district", sa.String(length=100), nullable=True),
        sa.Column("taluk", sa.String(length=100), nullable=True),
        sa.Column("village", sa.String(length=100), nullable=True),
        sa.Column("latitude", sa.Numeric(precision=9, scale=6), nullable=True),
        sa.Column("longitude", sa.Numeric(precision=9, scale=6), nullable=True),
        sa.Column("area", sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column("unit", sa.String(length=20), nullable=True),
        sa.Column("soil_type", sa.String(length=100), nullable=True),
        sa.Column("water_source", sa.String(length=100), nullable=True),
        sa.Column("irrigation", sa.String(length=100), nullable=True),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], name=op.f("fk_farms_user_id_users"), ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_farms")),
    )
    op.create_index(op.f("ix_farms_created_at"), "farms", ["created_at"], unique=False)
    op.create_index(op.f("ix_farms_deleted_at"), "farms", ["deleted_at"], unique=False)
    op.create_index(op.f("ix_farms_district"), "farms", ["district"], unique=False)
    op.create_index(op.f("ix_farms_farm_name"), "farms", ["farm_name"], unique=False)
    op.create_index(op.f("ix_farms_taluk"), "farms", ["taluk"], unique=False)
    op.create_index(op.f("ix_farms_updated_at"), "farms", ["updated_at"], unique=False)
    op.create_index(op.f("ix_farms_user_id"), "farms", ["user_id"], unique=False)
    op.create_unique_constraint(op.f("uq_farms_user_id_farm_name"), "farms", ["user_id", "farm_name"])

    op.create_table(
        "recommendations",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("farm_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("season", sa.String(length=50), nullable=False),
        sa.Column("weather_snapshot", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column("market_snapshot", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column("soil_snapshot", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column("recommendation_version", sa.String(length=50), nullable=False),
        sa.Column("confidence", sa.Numeric(precision=5, scale=2), nullable=True),
        sa.Column("reasoning_json", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.ForeignKeyConstraint(["farm_id"], ["farms.id"], name=op.f("fk_recommendations_farm_id_farms"), ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], name=op.f("fk_recommendations_user_id_users"), ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_recommendations")),
    )
    op.create_index(op.f("ix_recommendations_created_at"), "recommendations", ["created_at"], unique=False)
    op.create_index(op.f("ix_recommendations_farm_id"), "recommendations", ["farm_id"], unique=False)
    op.create_index(op.f("ix_recommendations_season"), "recommendations", ["season"], unique=False)
    op.create_index(op.f("ix_recommendations_updated_at"), "recommendations", ["updated_at"], unique=False)
    op.create_index(op.f("ix_recommendations_user_id"), "recommendations", ["user_id"], unique=False)

    op.create_table(
        "conversations",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("farm_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("recommendation_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("started_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("ended_at", sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(["farm_id"], ["farms.id"], name=op.f("fk_conversations_farm_id_farms"), ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["recommendation_id"], ["recommendations.id"], name=op.f("fk_conversations_recommendation_id_recommendations"), ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], name=op.f("fk_conversations_user_id_users"), ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_conversations")),
    )
    op.create_index(op.f("ix_conversations_created_at"), "conversations", ["created_at"], unique=False)
    op.create_index(op.f("ix_conversations_farm_id"), "conversations", ["farm_id"], unique=False)
    op.create_index(op.f("ix_conversations_recommendation_id"), "conversations", ["recommendation_id"], unique=False)
    op.create_index(op.f("ix_conversations_updated_at"), "conversations", ["updated_at"], unique=False)
    op.create_index(op.f("ix_conversations_user_id"), "conversations", ["user_id"], unique=False)

    op.create_table(
        "chat_messages",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("conversation_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("role", sa.String(length=20), nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("tool_calls", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column("references", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.ForeignKeyConstraint(["conversation_id"], ["conversations.id"], name=op.f("fk_chat_messages_conversation_id_conversations"), ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_chat_messages")),
    )
    op.create_index(op.f("ix_chat_messages_conversation_id"), "chat_messages", ["conversation_id"], unique=False)
    op.create_index(op.f("ix_chat_messages_created_at"), "chat_messages", ["created_at"], unique=False)
    op.create_index(op.f("ix_chat_messages_role"), "chat_messages", ["role"], unique=False)
    op.create_index(op.f("ix_chat_messages_updated_at"), "chat_messages", ["updated_at"], unique=False)

    op.create_table(
        "weather_cache",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("district", sa.String(length=100), nullable=False),
        sa.Column("taluk", sa.String(length=100), nullable=True),
        sa.Column("forecast_date", sa.DateTime(timezone=True), nullable=False),
        sa.Column("temperature", sa.Numeric(precision=6, scale=2), nullable=True),
        sa.Column("rainfall", sa.Numeric(precision=6, scale=2), nullable=True),
        sa.Column("humidity", sa.Numeric(precision=6, scale=2), nullable=True),
        sa.Column("wind_speed", sa.Numeric(precision=6, scale=2), nullable=True),
        sa.Column("source", sa.String(length=100), nullable=True),
        sa.Column("ttl", sa.Integer(), nullable=True),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_weather_cache")),
    )
    op.create_index(op.f("ix_weather_cache_created_at"), "weather_cache", ["created_at"], unique=False)
    op.create_index(op.f("ix_weather_cache_district"), "weather_cache", ["district"], unique=False)
    op.create_index(op.f("ix_weather_cache_forecast_date"), "weather_cache", ["forecast_date"], unique=False)
    op.create_index(op.f("ix_weather_cache_taluk"), "weather_cache", ["taluk"], unique=False)
    op.create_index(op.f("ix_weather_cache_updated_at"), "weather_cache", ["updated_at"], unique=False)

    op.create_table(
        "market_prices",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("crop", sa.String(length=100), nullable=False),
        sa.Column("mandi", sa.String(length=100), nullable=True),
        sa.Column("district", sa.String(length=100), nullable=True),
        sa.Column("price", sa.Numeric(precision=12, scale=2), nullable=True),
        sa.Column("arrival", sa.Numeric(precision=12, scale=2), nullable=True),
        sa.Column("msp", sa.Numeric(precision=12, scale=2), nullable=True),
        sa.Column("source", sa.String(length=100), nullable=True),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_market_prices")),
    )
    op.create_index(op.f("ix_market_prices_crop"), "market_prices", ["crop"], unique=False)
    op.create_index(op.f("ix_market_prices_created_at"), "market_prices", ["created_at"], unique=False)
    op.create_index(op.f("ix_market_prices_district"), "market_prices", ["district"], unique=False)
    op.create_index(op.f("ix_market_prices_mandi"), "market_prices", ["mandi"], unique=False)
    op.create_index(op.f("ix_market_prices_updated_at"), "market_prices", ["updated_at"], unique=False)


def downgrade() -> None:
    op.drop_table("market_prices")
    op.drop_table("weather_cache")
    op.drop_table("chat_messages")
    op.drop_table("conversations")
    op.drop_table("recommendations")
    op.drop_table("farms")
    op.drop_table("farmer_profiles")
    op.drop_table("users")
