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
    wind_speed: Decimal | None = None
    trend: str = ""
    interpretation: str = ""
    spraying_window: str | None = None
    summary: str = ""
    forecast: list[WeatherForecastDay] = Field(default_factory=list)
    last_updated: datetime | None = None


class MarketHistoryPoint(BaseModel):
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
    previous_price: Decimal | None = None
    msp: Decimal | None = None
    msp_source: Literal["live", "estimated", "unavailable"] = "unavailable"
    price_vs_msp: str = ""
    trend_7d: str = ""
    trend_30d: str = ""
    trend_indicator: Literal["up", "down", "flat"] = "flat"
    summary: str = ""
    history_7d: list[Decimal] = Field(default_factory=list)
    history_30d: list[Decimal] = Field(default_factory=list)
    last_updated: datetime | None = None
