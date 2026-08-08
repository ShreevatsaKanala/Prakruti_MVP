from __future__ import annotations

from uuid import UUID

from fastapi import HTTPException, status

from app.repositories.farms import FarmRepository
from app.schemas.farms import FarmCreateRequest, FarmResponse, FarmUpdateRequest
from sqlalchemy.orm import Session


class FarmService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.repo = FarmRepository(db)

    def create_farm(self, *, user_id: UUID, payload: FarmCreateRequest) -> FarmResponse:
        data = payload.model_dump(exclude_unset=True)
        farm = self.repo.create(user_id=user_id, data=data)
        self.db.commit()
        return FarmResponse(
            id=str(farm.id),
            user_id=str(farm.user_id),
            created_at=farm.created_at,
            updated_at=farm.updated_at,
            **self._serialize_farm(farm),
        )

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

        data = payload.model_dump(exclude_unset=True, exclude_none=True)
        if not data:
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="No fields provided")

        self.repo.update(farm, data)
        self.db.commit()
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
            "village": farm.village,
            "taluk": farm.taluk,
            "district": farm.district,
            "state": farm.state,
            "country": farm.country,
            "latitude": farm.latitude,
            "longitude": farm.longitude,
            "total_area": farm.total_area,
            "cultivated_area": farm.cultivated_area,
            "irrigation_type": farm.irrigation_type,
            "soil_type": farm.soil_type,
            "primary_crop": farm.primary_crop,
            "secondary_crop": farm.secondary_crop,
        }
