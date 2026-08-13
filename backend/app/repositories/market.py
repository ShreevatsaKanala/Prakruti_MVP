from __future__ import annotations

from datetime import datetime, timezone
from decimal import Decimal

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
                .order_by(MarketPrice.updated_at.desc())
            )
            if district_match is not None:
                return district_match

        return self.db.scalar(
            select(MarketPrice)
            .where(MarketPrice.crop == crop)
            .order_by(MarketPrice.updated_at.desc())
        )

    def upsert(self, *, crop: str, mandi: str | None, district: str | None,
               price: Decimal | None, arrival: Decimal | None, msp: Decimal | None,
               source: str) -> MarketPrice:
        record = self.latest_for_crop(crop=crop, district=district)
        if record is None:
            record = MarketPrice(crop=crop, district=district)
            self.db.add(record)
        record.mandi = mandi
        record.district = district
        record.price = price
        record.arrival = arrival
        record.msp = msp
        record.source = source
        record.updated_at = datetime.now(timezone.utc)
        self.db.flush()
        return record
