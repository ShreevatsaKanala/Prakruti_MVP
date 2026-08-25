from __future__ import annotations

from typing import Any
from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class RecommendationRequest(BaseModel):
    farm_id: UUID


class FarmSnapshot(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    farm_name: str
    district: str | None = None
    taluk: str | None = None
    village: str | None = None
    latitude: Decimal | None = None
    longitude: Decimal | None = None
    area: Decimal | None = None
    unit: str | None = None
    soil_type: str | None = None
    water_source: str | None = None
    irrigation: str | None = None


class CropRecommendationItem(BaseModel):
    rank: int = Field(..., ge=1, le=3)
    crop_name: str = Field(..., min_length=1, max_length=100)
    score: int = Field(..., ge=0, le=100)
    profit_estimate_band: str = Field(..., min_length=1, max_length=20)
    weather_risk: str = Field(..., min_length=1, max_length=20)
    explanation: str = Field(..., min_length=1)


class WeatherContext(BaseModel):
    available: bool
    stale: bool = False
    risk: str
    summary: str
    snapshot: dict[str, Any] | None = None


class MarketContext(BaseModel):
    available: bool
    stale: bool = False
    risk: str
    summary: str
    snapshot: dict[str, Any] | None = None


class RecommendationResponse(BaseModel):
    recommendation_id: str
    farm: FarmSnapshot
    engine_type: str
    rule_version: str
    # Legacy name kept for API compatibility. Semantics: rule-score strength of
    # the top-3 crop matches (0–1), NOT statistical confidence.
    confidence: Decimal
    recommendation_strength: Decimal | None = None
    generated_at: datetime
    top_crops: list[CropRecommendationItem]
    alternatives: list[str]
    notes: str
    weather: WeatherContext | None = None
    market: MarketContext | None = None
    llm_summary: str | None = None
