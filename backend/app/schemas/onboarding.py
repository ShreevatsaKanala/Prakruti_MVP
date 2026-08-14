from __future__ import annotations

from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, field_validator

OWNERSHIP_TYPES = frozenset({"own", "lease"})
SEASON_PHASES = frozenset({"pre_sowing", "in_season"})
CROP_AGE_BANDS = frozenset({"under_1_month", "1_2_months", "over_2_months"})
CROP_CONDITIONS = frozenset({"healthy", "some_problems", "not_sure", "serious_losses"})


class OnboardingPlotResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    plot_number: int
    label: str | None = None
    area: Decimal | None = None
    unit: str | None = None
    soil_type: str | None = None
    water_source: str | None = None
    irrigation: str | None = None


class OnboardingFarmResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    farm_name: str
    district: str | None = None
    taluk: str | None = None
    hobli: str | None = None
    village: str | None = None
    latitude: Decimal | None = None
    longitude: Decimal | None = None
    area: Decimal | None = None
    unit: str | None = None
    ownership_type: str | None = None
    plot_count: int | None = None
    soil_type: str | None = None
    water_source: str | None = None
    irrigation: str | None = None
    plots: list[OnboardingPlotResponse] = Field(default_factory=list)


class OnboardingSeasonCropResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    crop: str
    crop_age_band: str | None = None
    crop_condition: str | None = None


class OnboardingStatusResponse(BaseModel):
    onboarding_completed: bool
    onboarding_completed_at: datetime | None = None
    current_step: str | None = None
    full_name: str | None = None
    preferred_language: str
    phone: str | None = None
    district: str | None = None
    taluk: str | None = None
    hobli: str | None = None
    village: str | None = None
    latitude: Decimal | None = None
    longitude: Decimal | None = None
    previous_season_crop: str | None = None
    season_before_crop: str | None = None
    has_sown_this_season: bool | None = None
    season_phase: str | None = None
    farm: OnboardingFarmResponse | None = None
    season_crop: OnboardingSeasonCropResponse | None = None


class OnboardingProfileRequest(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=255)
    preferred_language: str = Field(..., pattern="^(en|kn)$")


class OnboardingLocationRequest(BaseModel):
    district: str = Field(..., min_length=1, max_length=100)
    taluk: str = Field(..., min_length=1, max_length=100)
    hobli: str | None = Field(default=None, max_length=100)
    village: str = Field(..., min_length=1, max_length=100)
    latitude: Decimal | None = Field(default=None, ge=-90, le=90)
    longitude: Decimal | None = Field(default=None, ge=-180, le=180)

    @field_validator("district", "taluk", "village", mode="before")
    @classmethod
    def strip_required_strings(cls, value: str) -> str:
        if not isinstance(value, str):
            return value
        return value.strip()

    @field_validator("hobli", mode="before")
    @classmethod
    def strip_optional_hobli(cls, value: str | None) -> str | None:
        if value is None:
            return None
        if not isinstance(value, str):
            return value
        stripped = value.strip()
        return stripped or None


class OnboardingFarmRequest(BaseModel):
    farm_name: str = Field(..., min_length=1, max_length=255)
    area: Decimal = Field(..., gt=0)
    unit: str = Field(..., min_length=1, max_length=20)
    ownership_type: str = Field(..., min_length=1, max_length=20)
    plot_count: int = Field(..., ge=1, le=50)

    @field_validator("ownership_type")
    @classmethod
    def validate_ownership(cls, value: str) -> str:
        normalized = value.strip().lower()
        if normalized not in OWNERSHIP_TYPES:
            raise ValueError("ownership_type must be own or lease")
        return normalized


class PlotSoilUpdate(BaseModel):
    plot_number: int = Field(..., ge=1, le=50)
    soil_type: str = Field(..., min_length=1, max_length=100)


class OnboardingSoilRequest(BaseModel):
    plots: list[PlotSoilUpdate] = Field(..., min_length=1)


class PlotIrrigationUpdate(BaseModel):
    plot_number: int = Field(..., ge=1, le=50)
    irrigation: str = Field(..., min_length=1, max_length=100)
    water_source: str = Field(..., min_length=1, max_length=100)


class OnboardingIrrigationRequest(BaseModel):
    plots: list[PlotIrrigationUpdate] = Field(..., min_length=1)


class OnboardingHistoryRequest(BaseModel):
    previous_season_crop: str = Field(..., min_length=1, max_length=100)
    season_before_crop: str = Field(..., min_length=1, max_length=100)


class OnboardingSeasonRequest(BaseModel):
    has_sown_this_season: bool
    crop: str | None = Field(default=None, max_length=100)
    crop_age_band: str | None = Field(default=None, max_length=30)
    crop_condition: str | None = Field(default=None, max_length=30)

    @field_validator("crop_age_band")
    @classmethod
    def validate_age_band(cls, value: str | None) -> str | None:
        if value is None:
            return None
        normalized = value.strip().lower()
        if normalized not in CROP_AGE_BANDS:
            raise ValueError("invalid crop_age_band")
        return normalized

    @field_validator("crop_condition")
    @classmethod
    def validate_condition(cls, value: str | None) -> str | None:
        if value is None:
            return None
        normalized = value.strip().lower()
        if normalized not in CROP_CONDITIONS:
            raise ValueError("invalid crop_condition")
        return normalized


class OnboardingCompleteResponse(BaseModel):
    message: str
    onboarding_completed_at: datetime
