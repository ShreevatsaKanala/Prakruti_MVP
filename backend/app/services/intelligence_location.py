from __future__ import annotations

from dataclasses import dataclass
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories.farms import FarmRepository
from app.repositories.onboarding import OnboardingRepository


@dataclass(frozen=True)
class ResolvedLocation:
    farm_id: str | None
    farm_name: str | None
    district: str | None
    taluk: str | None
    village: str | None
    latitude: object | None
    longitude: object | None


def resolve_user_location(db: Session, user_id: UUID, farm_id: UUID | None) -> ResolvedLocation:
    farm_repo = FarmRepository(db)
    onboarding_repo = OnboardingRepository(db)

    if farm_id is not None:
        farm = farm_repo.get_by_id(farm_id=farm_id, user_id=user_id)
        if farm is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Farm not found")
        return ResolvedLocation(
            farm_id=str(farm.id),
            farm_name=farm.farm_name,
            district=farm.district,
            taluk=farm.taluk,
            village=farm.village,
            latitude=farm.latitude,
            longitude=farm.longitude,
        )

    farm = onboarding_repo.get_primary_farm(user_id)
    if farm is not None:
        return ResolvedLocation(
            farm_id=str(farm.id),
            farm_name=farm.farm_name,
            district=farm.district,
            taluk=farm.taluk,
            village=farm.village,
            latitude=farm.latitude,
            longitude=farm.longitude,
        )

    profile = onboarding_repo.get_profile(user_id)
    if profile is not None and profile.district:
        return ResolvedLocation(
            farm_id=None,
            farm_name=None,
            district=profile.district,
            taluk=profile.taluk,
            village=profile.village,
            latitude=profile.latitude,
            longitude=profile.longitude,
        )

    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No farm or location profile found")
