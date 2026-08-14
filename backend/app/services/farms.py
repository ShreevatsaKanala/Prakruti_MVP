from __future__ import annotations

from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.repositories.farms import FarmRepository
from app.schemas.farms import FarmCreateRequest, FarmResponse, FarmUpdateRequest


class FarmService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.repo = FarmRepository(db)

    def create_farm(self, *, user_id: UUID, payload: FarmCreateRequest) -> FarmResponse:
        data = payload.model_dump()
        try:
            farm = self.repo.create(user_id=user_id, data=data)
            self.db.commit()
            self.db.refresh(farm)
        except IntegrityError:
            self.db.rollback()
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A farm with this name already exists",
            ) from None
        return self._to_response(farm)

    def list_farms(self, *, user_id: UUID) -> list[FarmResponse]:
        farms = self.repo.list_for_user(user_id=user_id)
        return [self._to_response(farm) for farm in farms]

    def get_farm(self, *, user_id: UUID, farm_id: UUID) -> FarmResponse:
        farm = self.repo.get_by_id(farm_id=farm_id, user_id=user_id)
        if farm is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Farm not found")
        return self._to_response(farm)

    def update_farm(self, *, user_id: UUID, farm_id: UUID, payload: FarmUpdateRequest) -> FarmResponse:
        farm = self.repo.get_by_id(farm_id=farm_id, user_id=user_id)
        if farm is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Farm not found")

        data = payload.model_dump(exclude_unset=True)
        if not data:
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="No fields provided")

        self.repo.update(farm, data)
        try:
            self.db.commit()
            self.db.refresh(farm)
        except IntegrityError:
            self.db.rollback()
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A farm with this name already exists",
            ) from None
        return self._to_response(farm)

    def delete_farm(self, *, user_id: UUID, farm_id: UUID) -> dict[str, str]:
        farm = self.repo.get_by_id(farm_id=farm_id, user_id=user_id)
        if farm is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Farm not found")

        self.repo.delete(farm)
        self.db.commit()
        return {"message": "Farm deleted"}

    def _to_response(self, farm) -> FarmResponse:
        return FarmResponse(
            id=str(farm.id),
            user_id=str(farm.user_id),
            created_at=farm.created_at,
            updated_at=farm.updated_at,
            **self._serialize_farm(farm),
        )

    def _serialize_farm(self, farm) -> dict[str, object]:
        return {
            "farm_name": farm.farm_name,
            "district": farm.district,
            "taluk": farm.taluk,
            "village": farm.village,
            "latitude": farm.latitude,
            "longitude": farm.longitude,
            "area": farm.area,
            "unit": farm.unit,
            "soil_type": farm.soil_type,
            "water_source": farm.water_source,
            "irrigation": farm.irrigation,
        }
