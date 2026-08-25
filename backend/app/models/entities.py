from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import Any
from uuid import UUID

from sqlalchemy import Date, DateTime, ForeignKey, Index, Integer, JSON, Numeric, String, Text, text
from sqlalchemy.dialects.postgresql import JSONB, UUID as PGUUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .base import Base, SoftDeleteMixin, TimestampMixin, UUIDPrimaryKeyMixin


class OTPChallenge(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "otp_challenges"

    phone: Mapped[str] = mapped_column(String(20), nullable=False, index=True)
    otp_hash: Mapped[str] = mapped_column(String(128), nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)


class AuthToken(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "auth_tokens"

    user_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    token: Mapped[str] = mapped_column(String(500), nullable=False, unique=True, index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True, index=True)

    user: Mapped["User"] = relationship(back_populates="auth_tokens")


class User(Base, UUIDPrimaryKeyMixin, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "users"

    phone: Mapped[str | None] = mapped_column(String(20), nullable=True, unique=True, index=True)
    email: Mapped[str | None] = mapped_column(String(255), nullable=True, unique=True, index=True)
    full_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    preferred_language: Mapped[str] = mapped_column(String(20), nullable=False, default="en")
    role: Mapped[str] = mapped_column(String(20), nullable=False, default="farmer", index=True)
    profile_photo: Mapped[str | None] = mapped_column(String(500), nullable=True)

    farmer_profile: Mapped["FarmerProfile | None"] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
    )
    farms: Mapped[list["Farm"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
    )
    recommendations: Mapped[list["Recommendation"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
    )
    conversations: Mapped[list["Conversation"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
    )
    auth_tokens: Mapped[list[AuthToken]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
    )
    season_tasks: Mapped[list["SeasonTask"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
    )
    season_journal_entries: Mapped[list["SeasonJournalEntry"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
    )


class FarmerProfile(Base, UUIDPrimaryKeyMixin, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "farmer_profiles"

    user_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )
    district: Mapped[str | None] = mapped_column(String(100), nullable=True, index=True)
    taluk: Mapped[str | None] = mapped_column(String(100), nullable=True, index=True)
    hobli: Mapped[str | None] = mapped_column(String(100), nullable=True)
    village: Mapped[str | None] = mapped_column(String(100), nullable=True)
    latitude: Mapped[Decimal | None] = mapped_column(Numeric(9, 6), nullable=True)
    longitude: Mapped[Decimal | None] = mapped_column(Numeric(9, 6), nullable=True)
    soil_type: Mapped[str | None] = mapped_column(String(100), nullable=True)
    water_source: Mapped[str | None] = mapped_column(String(100), nullable=True)
    irrigation: Mapped[str | None] = mapped_column(String(100), nullable=True)
    preferred_crops: Mapped[list[str] | None] = mapped_column(JSONB, nullable=True)
    onboarding_completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    season_phase: Mapped[str | None] = mapped_column(String(20), nullable=True, index=True)
    has_sown_this_season: Mapped[bool | None] = mapped_column(nullable=True)
    previous_season_crop: Mapped[str | None] = mapped_column(String(100), nullable=True)
    season_before_crop: Mapped[str | None] = mapped_column(String(100), nullable=True)
    subscription_tier: Mapped[str] = mapped_column(String(20), nullable=False, default="free", server_default="free")

    user: Mapped[User] = relationship(back_populates="farmer_profile")


class Farm(Base, UUIDPrimaryKeyMixin, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "farms"
    __table_args__ = (
        Index(
            "uq_farms_user_id_farm_name_active",
            "user_id",
            "farm_name",
            unique=True,
            postgresql_where=text("deleted_at IS NULL"),
            sqlite_where=text("deleted_at IS NULL"),
        ),
    )

    user_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    farm_name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    district: Mapped[str | None] = mapped_column(String(100), nullable=True, index=True)
    taluk: Mapped[str | None] = mapped_column(String(100), nullable=True, index=True)
    hobli: Mapped[str | None] = mapped_column(String(100), nullable=True)
    village: Mapped[str | None] = mapped_column(String(100), nullable=True)
    latitude: Mapped[Decimal | None] = mapped_column(Numeric(9, 6), nullable=True)
    longitude: Mapped[Decimal | None] = mapped_column(Numeric(9, 6), nullable=True)
    area: Mapped[Decimal | None] = mapped_column(Numeric(10, 2), nullable=True)
    unit: Mapped[str | None] = mapped_column(String(20), nullable=True)
    soil_type: Mapped[str | None] = mapped_column(String(100), nullable=True)
    water_source: Mapped[str | None] = mapped_column(String(100), nullable=True)
    irrigation: Mapped[str | None] = mapped_column(String(100), nullable=True)
    ownership_type: Mapped[str | None] = mapped_column(String(20), nullable=True)
    plot_count: Mapped[int | None] = mapped_column(Integer, nullable=True)

    user: Mapped[User] = relationship(back_populates="farms")
    plots: Mapped[list["FarmPlot"]] = relationship(
        back_populates="farm",
        cascade="all, delete-orphan",
    )
    season_crop: Mapped["FarmSeasonCrop | None"] = relationship(
        back_populates="farm",
        cascade="all, delete-orphan",
        uselist=False,
    )
    recommendations: Mapped[list["Recommendation"]] = relationship(
        back_populates="farm",
        cascade="all, delete-orphan",
    )
    conversations: Mapped[list["Conversation"]] = relationship(
        back_populates="farm",
        cascade="all, delete-orphan",
    )
    satellite_observations: Mapped[list["SatelliteObservation"]] = relationship(
        back_populates="farm",
        cascade="all, delete-orphan",
    )
    alerts: Mapped[list["FarmAlert"]] = relationship(
        back_populates="farm",
        cascade="all, delete-orphan",
    )
    season_tasks: Mapped[list["SeasonTask"]] = relationship(
        back_populates="farm",
        cascade="all, delete-orphan",
    )
    season_journal_entries: Mapped[list["SeasonJournalEntry"]] = relationship(
        back_populates="farm",
        cascade="all, delete-orphan",
    )


class Recommendation(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "recommendations"

    user_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    farm_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("farms.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    season: Mapped[str] = mapped_column(String(50), nullable=False, index=True)
    weather_snapshot: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)
    market_snapshot: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)
    soil_snapshot: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)
    recommendation_version: Mapped[str] = mapped_column(String(50), nullable=False, default="v1")
    confidence: Mapped[Decimal | None] = mapped_column(Numeric(5, 2), nullable=True)
    reasoning_json: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)

    user: Mapped[User] = relationship(back_populates="recommendations")
    farm: Mapped[Farm] = relationship(back_populates="recommendations")
    conversations: Mapped[list["Conversation"]] = relationship(
        back_populates="recommendation",
        cascade="all, delete-orphan",
    )


class Conversation(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "conversations"

    user_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    farm_id: Mapped[UUID | None] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("farms.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )
    recommendation_id: Mapped[UUID | None] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("recommendations.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    ended_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    title: Mapped[str | None] = mapped_column(String(255), nullable=True)

    user: Mapped[User] = relationship(back_populates="conversations")
    farm: Mapped[Farm] = relationship(back_populates="conversations")
    recommendation: Mapped[Recommendation | None] = relationship(back_populates="conversations")
    messages: Mapped[list["ChatMessage"]] = relationship(
        back_populates="conversation",
        cascade="all, delete-orphan",
    )


class ChatMessage(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "chat_messages"

    conversation_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("conversations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    role: Mapped[str] = mapped_column(String(20), nullable=False, index=True)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    tool_calls: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)
    references: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)

    conversation: Mapped[Conversation] = relationship(back_populates="messages")


class DealerProfile(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "dealer_profiles"

    phone: Mapped[str] = mapped_column(String(20), nullable=False, unique=True, index=True)
    tier: Mapped[str] = mapped_column(String(20), nullable=False, default="bronze", server_default="bronze")
    pro_subscribed: Mapped[bool] = mapped_column(nullable=False, default=False, server_default=text("false"))


class CropDiagnosisReport(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "crop_diagnosis_reports"

    user_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    farm_id: Mapped[UUID | None] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("farms.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    farm_name: Mapped[str] = mapped_column(String(255), nullable=False)
    issue: Mapped[str] = mapped_column(String(500), nullable=False)
    observation: Mapped[str] = mapped_column(Text, nullable=False)
    analysis: Mapped[str | None] = mapped_column(Text, nullable=True)
    recommendations: Mapped[str | None] = mapped_column(Text, nullable=True)
    confidence: Mapped[str | None] = mapped_column(String(20), nullable=True)
    analysis_source: Mapped[str | None] = mapped_column(String(20), nullable=True)


class CreditLoanApplication(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "credit_loan_applications"

    user_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )
    state: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)


class FarmPlot(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "farm_plots"

    farm_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("farms.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    plot_number: Mapped[int] = mapped_column(Integer, nullable=False)
    label: Mapped[str | None] = mapped_column(String(100), nullable=True)
    area: Mapped[Decimal | None] = mapped_column(Numeric(10, 2), nullable=True)
    unit: Mapped[str | None] = mapped_column(String(20), nullable=True)
    soil_type: Mapped[str | None] = mapped_column(String(100), nullable=True)
    water_source: Mapped[str | None] = mapped_column(String(100), nullable=True)
    irrigation: Mapped[str | None] = mapped_column(String(100), nullable=True)

    farm: Mapped[Farm] = relationship(back_populates="plots")


class FarmSeasonCrop(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "farm_season_crops"

    farm_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("farms.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )
    crop: Mapped[str] = mapped_column(String(100), nullable=False)
    crop_age_band: Mapped[str | None] = mapped_column(String(30), nullable=True)
    crop_condition: Mapped[str | None] = mapped_column(String(30), nullable=True)

    farm: Mapped[Farm] = relationship(back_populates="season_crop")


class WeatherCache(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "weather_cache"

    district: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    taluk: Mapped[str | None] = mapped_column(String(100), nullable=True, index=True)
    forecast_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)
    temperature: Mapped[Decimal | None] = mapped_column(Numeric(6, 2), nullable=True)
    rainfall: Mapped[Decimal | None] = mapped_column(Numeric(6, 2), nullable=True)
    humidity: Mapped[Decimal | None] = mapped_column(Numeric(6, 2), nullable=True)
    wind_speed: Mapped[Decimal | None] = mapped_column(Numeric(6, 2), nullable=True)
    source: Mapped[str | None] = mapped_column(String(100), nullable=True)
    ttl: Mapped[int | None] = mapped_column(Integer, nullable=True)
    extended_data: Mapped[dict | None] = mapped_column(JSON, nullable=True)


class MarketPrice(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "market_prices"

    crop: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    mandi: Mapped[str | None] = mapped_column(String(100), nullable=True, index=True)
    district: Mapped[str | None] = mapped_column(String(100), nullable=True, index=True)
    price: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)
    min_price: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)
    max_price: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)
    arrival: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)
    msp: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)
    variety: Mapped[str | None] = mapped_column(String(100), nullable=True)
    grade: Mapped[str | None] = mapped_column(String(100), nullable=True)
    price_date: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    source: Mapped[str | None] = mapped_column(String(100), nullable=True)


class SatelliteObservation(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "satellite_observations"
    __table_args__ = (
        Index("ix_satellite_farm_date", "farm_id", "observation_date"),
    )

    farm_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("farms.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    latitude: Mapped[Decimal] = mapped_column(Numeric(9, 6), nullable=False)
    longitude: Mapped[Decimal] = mapped_column(Numeric(9, 6), nullable=False)
    ndvi: Mapped[Decimal | None] = mapped_column(Numeric(5, 3), nullable=True)
    ndwi: Mapped[Decimal | None] = mapped_column(Numeric(5, 3), nullable=True)
    label: Mapped[str | None] = mapped_column(String(50), nullable=True)
    cloud_coverage: Mapped[Decimal | None] = mapped_column(Numeric(5, 2), nullable=True)
    observation_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    source: Mapped[str] = mapped_column(String(100), nullable=False, default="copernicus-sentinel2")

    farm: Mapped["Farm"] = relationship(back_populates="satellite_observations")


class FarmAlert(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "farm_alerts"

    farm_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("farms.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    alert_type: Mapped[str] = mapped_column(String(50), nullable=False)
    severity: Mapped[str] = mapped_column(String(20), nullable=False, default="info")
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    data_json: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)
    acknowledged_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    farm: Mapped["Farm"] = relationship(back_populates="alerts")


class SeasonTask(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "season_tasks"

    user_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    farm_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("farms.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    due_date: Mapped[str | None] = mapped_column(String(30), nullable=True)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="pending")
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    user: Mapped["User"] = relationship(back_populates="season_tasks")
    farm: Mapped["Farm"] = relationship(back_populates="season_tasks")


class SeasonJournalEntry(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "season_journal_entries"

    user_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    farm_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("farms.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    crop: Mapped[str | None] = mapped_column(String(100), nullable=True)
    season: Mapped[str | None] = mapped_column(String(50), nullable=True)
    entry_date: Mapped[str] = mapped_column(String(30), nullable=False)
    note: Mapped[str] = mapped_column(Text, nullable=False)
    image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    stage_label: Mapped[str | None] = mapped_column(String(100), nullable=True)

    user: Mapped["User"] = relationship(back_populates="season_journal_entries")
    farm: Mapped["Farm"] = relationship(back_populates="season_journal_entries")
