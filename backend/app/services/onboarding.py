from __future__ import annotations

from datetime import datetime, timezone
from decimal import Decimal
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.entities import Farm, FarmPlot, FarmerProfile
from app.repositories.onboarding import OnboardingRepository
from app.schemas.onboarding import (
    OnboardingCompleteResponse,
    OnboardingFarmRequest,
    OnboardingFarmResponse,
    OnboardingHistoryRequest,
    OnboardingIrrigationRequest,
    OnboardingLocationRequest,
    OnboardingPlotResponse,
    OnboardingProfileRequest,
    OnboardingSeasonCropResponse,
    OnboardingSeasonRequest,
    OnboardingSoilRequest,
    OnboardingStatusResponse,
)


class OnboardingService:
    def __init__(self, db: Session) -> None:
        self.repo = OnboardingRepository(db)
        self.db = db

    def _ensure_not_completed(self, profile: FarmerProfile) -> None:
        if profile.onboarding_completed_at is not None:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="onboarding already completed")

    def _plot_response(self, plot: FarmPlot) -> OnboardingPlotResponse:
        return OnboardingPlotResponse(
            id=str(plot.id),
            plot_number=plot.plot_number,
            label=plot.label,
            area=plot.area,
            unit=plot.unit,
            soil_type=plot.soil_type,
            water_source=plot.water_source,
            irrigation=plot.irrigation,
        )

    def _farm_response(self, farm: Farm) -> OnboardingFarmResponse:
        plots = sorted(farm.plots, key=lambda p: p.plot_number)
        return OnboardingFarmResponse(
            id=str(farm.id),
            farm_name=farm.farm_name,
            district=farm.district,
            taluk=farm.taluk,
            hobli=farm.hobli,
            village=farm.village,
            latitude=farm.latitude,
            longitude=farm.longitude,
            area=farm.area,
            unit=farm.unit,
            ownership_type=farm.ownership_type,
            plot_count=farm.plot_count,
            soil_type=farm.soil_type,
            water_source=farm.water_source,
            irrigation=farm.irrigation,
            plots=[self._plot_response(plot) for plot in plots],
        )

    def _infer_current_step(self, user, profile: FarmerProfile, farm: Farm | None) -> str:
        if not user.full_name:
            return "profile"
        if not profile.district or not profile.taluk or not profile.village:
            return "location"
        if farm is None or not farm.area or not farm.ownership_type or not farm.plot_count:
            return "land"
        plots = sorted(farm.plots, key=lambda p: p.plot_number)
        if not plots or any(plot.soil_type is None for plot in plots):
            return "soil"
        if any(plot.irrigation is None or plot.water_source is None for plot in plots):
            return "irrigation"
        if not profile.previous_season_crop or not profile.season_before_crop:
            return "history"
        if profile.has_sown_this_season is None:
            return "season"
        return "complete"

    def get_status(self, user_id: UUID) -> OnboardingStatusResponse:
        user = self.repo.get_user(user_id)
        if user is None:
            raise HTTPException(status_code=404, detail="user not found")
        profile = self.repo.get_or_create_profile(user_id)
        farm = self.repo.get_primary_farm(user_id)
        season_crop = farm.season_crop if farm is not None else None
        completed = profile.onboarding_completed_at is not None
        current_step = None if completed else self._infer_current_step(user, profile, farm)

        return OnboardingStatusResponse(
            onboarding_completed=completed,
            onboarding_completed_at=profile.onboarding_completed_at,
            current_step=current_step,
            full_name=user.full_name,
            preferred_language=user.preferred_language,
            phone=user.phone,
            district=profile.district,
            taluk=profile.taluk,
            hobli=profile.hobli,
            village=profile.village,
            latitude=profile.latitude,
            longitude=profile.longitude,
            previous_season_crop=profile.previous_season_crop,
            season_before_crop=profile.season_before_crop,
            has_sown_this_season=profile.has_sown_this_season,
            season_phase=profile.season_phase,
            farm=self._farm_response(farm) if farm is not None else None,
            season_crop=(
                OnboardingSeasonCropResponse(
                    crop=season_crop.crop,
                    crop_age_band=season_crop.crop_age_band,
                    crop_condition=season_crop.crop_condition,
                )
                if season_crop is not None
                else None
            ),
        )

    def update_profile(self, user_id: UUID, payload: OnboardingProfileRequest) -> OnboardingStatusResponse:
        user = self.repo.get_user(user_id)
        if user is None:
            raise HTTPException(status_code=404, detail="user not found")
        profile = self.repo.get_or_create_profile(user_id)
        self._ensure_not_completed(profile)
        user.full_name = payload.full_name.strip()
        user.preferred_language = payload.preferred_language
        self.db.flush()
        self.db.commit()
        return self.get_status(user_id)

    def update_location(self, user_id: UUID, payload: OnboardingLocationRequest) -> OnboardingStatusResponse:
        profile = self.repo.get_or_create_profile(user_id)
        self._ensure_not_completed(profile)
        profile.district = payload.district.strip()
        profile.taluk = payload.taluk.strip()
        profile.hobli = payload.hobli.strip() if payload.hobli else None
        profile.village = payload.village.strip()
        profile.latitude = payload.latitude
        profile.longitude = payload.longitude
        self.db.commit()
        return self.get_status(user_id)

    def update_farm(self, user_id: UUID, payload: OnboardingFarmRequest) -> OnboardingStatusResponse:
        profile = self.repo.get_or_create_profile(user_id)
        self._ensure_not_completed(profile)
        if not profile.district or not profile.taluk or not profile.village:
            raise HTTPException(status_code=400, detail="location must be saved before farm details")

        farm = self.repo.get_primary_farm(user_id)
        farm_data = {
            "farm_name": payload.farm_name.strip(),
            "district": profile.district,
            "taluk": profile.taluk,
            "hobli": profile.hobli,
            "village": profile.village,
            "latitude": profile.latitude,
            "longitude": profile.longitude,
            "area": payload.area,
            "unit": payload.unit.strip(),
            "ownership_type": payload.ownership_type,
            "plot_count": payload.plot_count,
        }

        try:
            if farm is None:
                farm = self.repo.create_farm(user_id, farm_data)
            else:
                for field, value in farm_data.items():
                    setattr(farm, field, value)
                self.db.flush()
            self.repo.replace_plots(farm, payload.plot_count)
            self.db.commit()
        except IntegrityError:
            self.db.rollback()
            raise HTTPException(status_code=409, detail="farm name already exists") from None

        farm = self.repo.get_primary_farm(user_id)
        if farm is None:
            raise HTTPException(status_code=500, detail="failed to load farm")
        return self.get_status(user_id)

    def _get_farm_or_400(self, user_id: UUID) -> Farm:
        farm = self.repo.get_primary_farm(user_id)
        if farm is None or not farm.plot_count:
            raise HTTPException(status_code=400, detail="farm must be saved before plot details")
        return farm

    def update_soil(self, user_id: UUID, payload: OnboardingSoilRequest) -> OnboardingStatusResponse:
        profile = self.repo.get_or_create_profile(user_id)
        self._ensure_not_completed(profile)
        farm = self._get_farm_or_400(user_id)
        plot_map = {plot.plot_number: plot for plot in farm.plots}
        expected = set(range(1, farm.plot_count + 1))
        provided = {item.plot_number for item in payload.plots}
        if provided != expected:
            raise HTTPException(status_code=400, detail="all plots must be provided")

        for item in payload.plots:
            plot = plot_map.get(item.plot_number)
            if plot is None:
                raise HTTPException(status_code=400, detail="invalid plot_number")
            plot.soil_type = item.soil_type.strip()

        if farm.plots:
            first_soil = sorted(farm.plots, key=lambda p: p.plot_number)[0].soil_type
            farm.soil_type = first_soil
        self.db.commit()
        return self.get_status(user_id)

    def update_irrigation(self, user_id: UUID, payload: OnboardingIrrigationRequest) -> OnboardingStatusResponse:
        profile = self.repo.get_or_create_profile(user_id)
        self._ensure_not_completed(profile)
        farm = self._get_farm_or_400(user_id)
        plot_map = {plot.plot_number: plot for plot in farm.plots}
        expected = set(range(1, farm.plot_count + 1))
        provided = {item.plot_number for item in payload.plots}
        if provided != expected:
            raise HTTPException(status_code=400, detail="all plots must be provided")

        for item in payload.plots:
            plot = plot_map.get(item.plot_number)
            if plot is None:
                raise HTTPException(status_code=400, detail="invalid plot_number")
            plot.irrigation = item.irrigation.strip()
            plot.water_source = item.water_source.strip()

        first_plot = sorted(farm.plots, key=lambda p: p.plot_number)[0]
        farm.irrigation = first_plot.irrigation
        farm.water_source = first_plot.water_source
        profile.irrigation = first_plot.irrigation
        profile.water_source = first_plot.water_source
        if farm.plots:
            profile.soil_type = sorted(farm.plots, key=lambda p: p.plot_number)[0].soil_type
        self.db.commit()
        return self.get_status(user_id)

    def update_history(self, user_id: UUID, payload: OnboardingHistoryRequest) -> OnboardingStatusResponse:
        profile = self.repo.get_or_create_profile(user_id)
        self._ensure_not_completed(profile)
        profile.previous_season_crop = payload.previous_season_crop.strip()
        profile.season_before_crop = payload.season_before_crop.strip()
        self.db.commit()
        return self.get_status(user_id)

    def update_season(self, user_id: UUID, payload: OnboardingSeasonRequest) -> OnboardingStatusResponse:
        profile = self.repo.get_or_create_profile(user_id)
        farm = self.repo.get_primary_farm(user_id)
        if farm is None:
            raise HTTPException(status_code=400, detail="farm must be saved before season details")
        profile.has_sown_this_season = payload.has_sown_this_season

        if payload.has_sown_this_season:
            if not payload.crop or not payload.crop_age_band or not payload.crop_condition:
                raise HTTPException(status_code=400, detail="in-season crop details are required")
            profile.season_phase = "in_season"
            self.repo.upsert_season_crop(
                farm.id,
                {
                    "crop": payload.crop.strip(),
                    "crop_age_band": payload.crop_age_band,
                    "crop_condition": payload.crop_condition,
                },
            )
        else:
            profile.season_phase = "pre_sowing"
            self.repo.delete_season_crop(farm.id)

        self.db.commit()
        return self.get_status(user_id)

    def complete(self, user_id: UUID) -> OnboardingCompleteResponse:
        status_response = self.get_status(user_id)
        if status_response.onboarding_completed:
            raise HTTPException(status_code=400, detail="onboarding already completed")
        if status_response.current_step != "complete":
            raise HTTPException(status_code=400, detail="onboarding is incomplete")

        profile = self.repo.get_or_create_profile(user_id)
        profile.onboarding_completed_at = datetime.now(timezone.utc)
        self.db.commit()
        return OnboardingCompleteResponse(
            message="onboarding completed",
            onboarding_completed_at=profile.onboarding_completed_at,
        )
