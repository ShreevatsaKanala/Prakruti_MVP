from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.entities import MarketPrice


class MarketRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def latest_for_crop(self, *, crop: str, district: str | None) -> MarketPrice | None:
        if district is not None:
            district_match = self.db.scalar(
                select(MarketPrice)
                .where(MarketPrice.crop == crop, MarketPrice.district == district)
                .order_by(MarketPrice.created_at.desc())
            )
            if district_match is not None:
                return district_match

        return self.db.scalar(
            select(MarketPrice)
            .where(MarketPrice.crop == crop)
            .order_by(MarketPrice.created_at.desc())
        )