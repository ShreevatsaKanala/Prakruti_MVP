from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.schemas.onboarding import (
    OnboardingCompleteResponse,
    OnboardingFarmRequest,
    OnboardingHistoryRequest,
    OnboardingIrrigationRequest,
    OnboardingLocationRequest,
    OnboardingProfileRequest,
    OnboardingSeasonRequest,
    OnboardingSoilRequest,
    OnboardingStatusResponse,
)
from app.services.onboarding import OnboardingService

router = APIRouter()


def get_onboarding_service(db: Session = Depends(get_db)) -> OnboardingService:
    return OnboardingService(db)


@router.get("", status_code=status.HTTP_200_OK, response_model=OnboardingStatusResponse)
def get_onboarding_status(
    user: tuple[UUID, str] = Depends(get_current_user),
    service: OnboardingService = Depends(get_onboarding_service),
) -> OnboardingStatusResponse:
    return service.get_status(user[0])


@router.put("/profile", status_code=status.HTTP_200_OK, response_model=OnboardingStatusResponse)
def update_onboarding_profile(
    payload: OnboardingProfileRequest,
    user: tuple[UUID, str] = Depends(get_current_user),
    service: OnboardingService = Depends(get_onboarding_service),
) -> OnboardingStatusResponse:
    return service.update_profile(user[0], payload)


@router.put("/location", status_code=status.HTTP_200_OK, response_model=OnboardingStatusResponse)
def update_onboarding_location(
    payload: OnboardingLocationRequest,
    user: tuple[UUID, str] = Depends(get_current_user),
    service: OnboardingService = Depends(get_onboarding_service),
) -> OnboardingStatusResponse:
    return service.update_location(user[0], payload)


@router.put("/farm", status_code=status.HTTP_200_OK, response_model=OnboardingStatusResponse)
def update_onboarding_farm(
    payload: OnboardingFarmRequest,
    user: tuple[UUID, str] = Depends(get_current_user),
    service: OnboardingService = Depends(get_onboarding_service),
) -> OnboardingStatusResponse:
    return service.update_farm(user[0], payload)


@router.put("/soil", status_code=status.HTTP_200_OK, response_model=OnboardingStatusResponse)
def update_onboarding_soil(
    payload: OnboardingSoilRequest,
    user: tuple[UUID, str] = Depends(get_current_user),
    service: OnboardingService = Depends(get_onboarding_service),
) -> OnboardingStatusResponse:
    return service.update_soil(user[0], payload)


@router.put("/irrigation", status_code=status.HTTP_200_OK, response_model=OnboardingStatusResponse)
def update_onboarding_irrigation(
    payload: OnboardingIrrigationRequest,
    user: tuple[UUID, str] = Depends(get_current_user),
    service: OnboardingService = Depends(get_onboarding_service),
) -> OnboardingStatusResponse:
    return service.update_irrigation(user[0], payload)


@router.put("/history", status_code=status.HTTP_200_OK, response_model=OnboardingStatusResponse)
def update_onboarding_history(
    payload: OnboardingHistoryRequest,
    user: tuple[UUID, str] = Depends(get_current_user),
    service: OnboardingService = Depends(get_onboarding_service),
) -> OnboardingStatusResponse:
    return service.update_history(user[0], payload)


@router.put("/season", status_code=status.HTTP_200_OK, response_model=OnboardingStatusResponse)
def update_onboarding_season(
    payload: OnboardingSeasonRequest,
    user: tuple[UUID, str] = Depends(get_current_user),
    service: OnboardingService = Depends(get_onboarding_service),
) -> OnboardingStatusResponse:
    return service.update_season(user[0], payload)


@router.post("/complete", status_code=status.HTTP_200_OK, response_model=OnboardingCompleteResponse)
def complete_onboarding(
    user: tuple[UUID, str] = Depends(get_current_user),
    service: OnboardingService = Depends(get_onboarding_service),
) -> OnboardingCompleteResponse:
    return service.complete(user[0])
