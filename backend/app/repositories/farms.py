from __future__ import annotations

from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.entities import Farm, User


class FarmRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def create(self, *, user_id: UUID, data: dict[str, object]) -> Farm:
        farm = Farm(user_id=user_id, **data)
        self.db.add(farm)
        self.db.flush()
        return farm

    def get_by_id(self, *, farm_id: UUID, user_id: UUID) -> Farm | None:
        return self.db.scalar(select(Farm).where(Farm.id == farm_id, Farm.user_id == user_id, Farm.deleted_at.is_(None)))

    def list_for_user(self, *, user_id: UUID) -> list[Farm]:
        return list(
            self.db.scalars(
                select(Farm)
                .where(Farm.user_id == user_id, Farm.deleted_at.is_(None))
                .order_by(Farm.created_at.desc())
            ).all()
        )

    def update(self, farm: Farm, data: dict[str, object]) -> Farm:
        for field, value in data.items():
            setattr(farm, field, value)
        self.db.flush()
        return farm

    def delete(self, farm: Farm) -> None:
        farm.deleted_at = datetime.now(timezone.utc)
        self.db.flush()
