from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import Any
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class FarmBase(BaseModel):
    farm_name: str = Field(..., min_length=1, max_length=255)
    village: str | None = Field(default=None, max_length=100)
    taluk: str | None = Field(default=None, max_length=100)
    district: str | None = Field(default=None, max_length=100)
    state: str | None = Field(default=None, max_length=100)
    country: str | None = Field(default=None, max_length=100)
    latitude: Decimal | None = Field(default=None, ge=-90, le=90)
    longitude: Decimal | None = Field(default=None, ge=-180, le=180)
    total_area: Decimal | None = Field(default=None, ge=0)
    cultivated_area: Decimal | None = Field(default=None, ge=0)
    irrigation_type: str | None = Field(default=None, max_length=100)
    soil_type: str | None = Field(default=None, max_length=100)
    primary_crop: str | None = Field(default=None, max_length=100)
    secondary_crop: str | None = Field(default=None, max_length=100)


class FarmCreateRequest(FarmBase):
    pass


class FarmUpdateRequest(FarmBase):
    farm_name: str | None = Field(default=None, min_length=1, max_length=255)
    village: str | None = Field(default=None, max_length=100)
    taluk: str | None = Field(default=None, max_length=100)
    district: str | None = Field(default=None, max_length=100)
    state: str | None = Field(default=None, max_length=100)
    country: str | None = Field(default=None, max_length=100)
    latitude: Decimal | None = Field(default=None, ge=-90, le=90)
    longitude: Decimal | None = Field(default=None, ge=-180, le=180)
    total_area: Decimal | None = Field(default=None, ge=0)
    cultivated_area: Decimal | None = Field(default=None, ge=0)
    irrigation_type: str | None = Field(default=None, max_length=100)
    soil_type: str | None = Field(default=None, max_length=100)
    primary_crop: str | None = Field(default=None, max_length=100)
    secondary_crop: str | None = Field(default=None, max_length=100)


class FarmResponse(FarmBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime
