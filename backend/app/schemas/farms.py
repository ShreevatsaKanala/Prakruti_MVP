from __future__ import annotations

from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class FarmBase(BaseModel):
    farm_name: str = Field(..., min_length=1, max_length=255)
    district: str | None = Field(default=None, max_length=100)
    taluk: str | None = Field(default=None, max_length=100)
    village: str | None = Field(default=None, max_length=100)
    latitude: Decimal | None = Field(default=None, ge=-90, le=90)
    longitude: Decimal | None = Field(default=None, ge=-180, le=180)
    area: Decimal | None = Field(default=None, gt=0)
    unit: str | None = Field(default=None, max_length=20)
    soil_type: str | None = Field(default=None, max_length=100)
    water_source: str | None = Field(default=None, max_length=100)
    irrigation: str | None = Field(default=None, max_length=100)


class FarmCreateRequest(BaseModel):
    farm_name: str = Field(..., min_length=1, max_length=255)
    district: str = Field(..., min_length=1, max_length=100)
    taluk: str = Field(..., min_length=1, max_length=100)
    village: str = Field(..., min_length=1, max_length=100)
    latitude: Decimal | None = Field(default=None, ge=-90, le=90)
    longitude: Decimal | None = Field(default=None, ge=-180, le=180)
    area: Decimal = Field(..., gt=0)
    unit: str = Field(..., min_length=1, max_length=20)
    soil_type: str = Field(..., min_length=1, max_length=100)
    water_source: str = Field(..., min_length=1, max_length=100)
    irrigation: str = Field(..., min_length=1, max_length=100)


class FarmUpdateRequest(BaseModel):
    farm_name: str | None = Field(default=None, min_length=1, max_length=255)
    district: str | None = Field(default=None, max_length=100)
    taluk: str | None = Field(default=None, max_length=100)
    village: str | None = Field(default=None, max_length=100)
    latitude: Decimal | None = Field(default=None, ge=-90, le=90)
    longitude: Decimal | None = Field(default=None, ge=-180, le=180)
    area: Decimal | None = Field(default=None, gt=0)
    unit: str | None = Field(default=None, max_length=20)
    soil_type: str | None = Field(default=None, max_length=100)
    water_source: str | None = Field(default=None, max_length=100)
    irrigation: str | None = Field(default=None, max_length=100)


class FarmResponse(FarmBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime
