from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.schemas.farms import FarmCreateRequest, FarmResponse, FarmUpdateRequest
from app.services.farms import FarmService

router = APIRouter()


@router.get("/health")
def farms_status() -> dict[str, str]:
    return {"message": "farms module active"}


@router.post("", status_code=status.HTTP_201_CREATED, response_model=FarmResponse)
def create_farm(
    payload: FarmCreateRequest,
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> FarmResponse:
    service = FarmService(db)
    return service.create_farm(user_id=user[0], payload=payload)


@router.get("", status_code=status.HTTP_200_OK, response_model=list[FarmResponse])
def list_farms(
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[FarmResponse]:
    service = FarmService(db)
    return service.list_farms(user_id=user[0])


@router.get("/{farm_id}", status_code=status.HTTP_200_OK, response_model=FarmResponse)
def get_farm(
    farm_id: UUID,
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> FarmResponse:
    service = FarmService(db)
    return service.get_farm(user_id=user[0], farm_id=farm_id)


@router.get("/{farm_id}/twin", status_code=status.HTTP_200_OK)
def get_farm_twin(
    farm_id: UUID,
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    from app.services.digital_twin import DigitalTwinService
    service = DigitalTwinService(db)
    result = service.get_twin(user_id=user[0], farm_id=farm_id)
    from dataclasses import asdict
    return asdict(result)


@router.patch("/{farm_id}", status_code=status.HTTP_200_OK, response_model=FarmResponse)
def update_farm(
    farm_id: UUID,
    payload: FarmUpdateRequest,
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> FarmResponse:
    service = FarmService(db)
    return service.update_farm(user_id=user[0], farm_id=farm_id, payload=payload)


@router.delete("/{farm_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_farm(
    farm_id: UUID,
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Response:
    service = FarmService(db)
    service.delete_farm(user_id=user[0], farm_id=farm_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
