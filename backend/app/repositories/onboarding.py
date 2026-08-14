from __future__ import annotations

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.entities import Farm, FarmPlot, FarmSeasonCrop, FarmerProfile, User


class OnboardingRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_user(self, user_id: UUID) -> User | None:
        return self.db.get(User, user_id)

    def get_or_create_profile(self, user_id: UUID) -> FarmerProfile:
        profile = self.db.scalar(select(FarmerProfile).where(FarmerProfile.user_id == user_id))
        if profile is not None:
            return profile
        profile = FarmerProfile(user_id=user_id)
        self.db.add(profile)
        self.db.flush()
        return profile

    def get_profile(self, user_id: UUID) -> FarmerProfile | None:
        return self.db.scalar(select(FarmerProfile).where(FarmerProfile.user_id == user_id))

    def get_primary_farm(self, user_id: UUID) -> Farm | None:
        return self.db.scalar(
            select(Farm)
            .where(Farm.user_id == user_id, Farm.deleted_at.is_(None))
            .options(selectinload(Farm.plots), selectinload(Farm.season_crop))
            .order_by(Farm.created_at.asc())
        )

    def get_farm_for_user(self, farm_id: UUID, user_id: UUID) -> Farm | None:
        return self.db.scalar(
            select(Farm)
            .where(Farm.id == farm_id, Farm.user_id == user_id, Farm.deleted_at.is_(None))
            .options(selectinload(Farm.plots), selectinload(Farm.season_crop))
        )

    def create_farm(self, user_id: UUID, data: dict[str, object]) -> Farm:
        farm = Farm(user_id=user_id, **data)
        self.db.add(farm)
        self.db.flush()
        return farm

    def replace_plots(self, farm: Farm, plot_count: int) -> list[FarmPlot]:
        for plot in list(farm.plots):
            self.db.delete(plot)
        self.db.flush()
        plots: list[FarmPlot] = []
        for number in range(1, plot_count + 1):
            plot = FarmPlot(farm_id=farm.id, plot_number=number)
            self.db.add(plot)
            plots.append(plot)
        self.db.flush()
        return plots

    def upsert_season_crop(self, farm_id: UUID, data: dict[str, object]) -> FarmSeasonCrop:
        existing = self.db.scalar(select(FarmSeasonCrop).where(FarmSeasonCrop.farm_id == farm_id))
        if existing is not None:
            for field, value in data.items():
                setattr(existing, field, value)
            self.db.flush()
            return existing
        record = FarmSeasonCrop(farm_id=farm_id, **data)
        self.db.add(record)
        self.db.flush()
        return record

    def delete_season_crop(self, farm_id: UUID) -> None:
        existing = self.db.scalar(select(FarmSeasonCrop).where(FarmSeasonCrop.farm_id == farm_id))
        if existing is not None:
            self.db.delete(existing)
            self.db.flush()
