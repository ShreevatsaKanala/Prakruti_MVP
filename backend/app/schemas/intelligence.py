from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field


class WeatherForecastDay(BaseModel):
    day: str
    high: Decimal | None = None
    low: Decimal | None = None
    rain_probability: Decimal | None = None
    rainfall_mm: Decimal | None = None
    condition: str = "unknown"
    et0_mm: Decimal | None = None


class WeatherIntelligenceResponse(BaseModel):
    available: bool
    source: Literal["live", "estimated", "demo"] = "demo"
    stale: bool = False
    district: str | None = None
    taluk: str | None = None
    village: str | None = None
    temperature: Decimal | None = None
    feels_like: Decimal | None = None
    humidity: Decimal | None = None
    rainfall_mm: Decimal | None = None
    rain_probability: Decimal | None = None
    rainfall_confidence: Decimal | None = None
    wind_speed: Decimal | None = None
    et0_mm: Decimal | None = None
    soil_moisture: Decimal | None = None
    vpd: Decimal | None = None
    # Per-field provenance so clients never mistake derived values for observations.
    et0_source: Literal["live", "calculated", "unavailable"] = "unavailable"
    vpd_source: Literal["live", "calculated", "unavailable"] = "unavailable"
    soil_moisture_source: Literal["live", "estimated", "unavailable"] = "unavailable"
    rainfall_confidence_source: Literal["calculated", "estimated", "unavailable"] = "unavailable"
    trend: str = ""
    interpretation: str = ""
    spraying_window: str | None = None
    summary: str = ""
    forecast: list[WeatherForecastDay] = Field(default_factory=list)
    last_updated: datetime | None = None
    climate: dict[str, object] | None = None  # currently unused (always None); kept for API compatibility


class MarketHistoryPoint(BaseModel):
    """Currently unused; reserved for future timestamped price history."""
    price: Decimal
    recorded_at: datetime


class MarketIntelligenceResponse(BaseModel):
    available: bool
    source: Literal["live", "estimated", "demo"] = "demo"
    stale: bool = False
    crop: str
    district: str | None = None
    mandi: str | None = None
    current_price: Decimal | None = None
    min_price: Decimal | None = None
    max_price: Decimal | None = None
    variety: str | None = None
    grade: str | None = None
    arrival_date: datetime | None = None
    # Which government dataset served this quote (provenance), e.g.
    # "agmarknet_current" or "agmarknet_variety". Free-form for forward compat.
    dataset_source: str | None = None
    previous_price: Decimal | None = None
    msp: Decimal | None = None
    # "live"  = MSP carried by the provider print (rare)
    # "reference" = static GoI reference table (msp_reference.py)
    msp_source: Literal["live", "estimated", "reference", "unavailable"] = "unavailable"
    msp_season: str | None = None
    price_vs_msp: str = ""
    trend_7d: str = ""
    trend_30d: str = ""
    trend_indicator: Literal["up", "down", "flat"] = "flat"
    summary: str = ""
    history_7d: list[Decimal] = Field(default_factory=list)
    history_30d: list[Decimal] = Field(default_factory=list)
    last_updated: datetime | None = None
    quote_status: Literal["live", "last_known", "last_known_other_mandi", "no_report"] = "no_report"
    change_percent: Decimal | None = None
    high_7d: Decimal | None = None
    low_7d: Decimal | None = None
    last_sale_at: datetime | None = None
    reporting_note: str = ""
    distance_km: Decimal | None = None


class MarketOverviewResponse(BaseModel):
    district: str | None = None
    as_of: datetime
    live_count: int = 0
    last_known_count: int = 0
    no_report_count: int = 0
    quotes: list[MarketIntelligenceResponse] = Field(default_factory=list)
