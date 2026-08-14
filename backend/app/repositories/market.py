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

    def insert_price(
        self,
        *,
        crop: str,
        mandi: str | None,
        district: str | None,
        price: Decimal | None,
        arrival: Decimal | None,
        msp: Decimal | None,
        source: str,
    ) -> MarketPrice:
        record = MarketPrice(
            crop=crop,
            mandi=mandi,
            district=district,
            price=price,
            arrival=arrival,
            msp=msp,
            source=source,
        )
        self.db.add(record)
        self.db.flush()
        return record

    def upsert(self, *, crop: str, mandi: str | None, district: str | None,
               price: Decimal | None, arrival: Decimal | None, msp: Decimal | None,
               source: str) -> MarketPrice:
        return self.insert_price(
            crop=crop,
            mandi=mandi,
            district=district,
            price=price,
            arrival=arrival,
            msp=msp,
            source=source,
        )

    def history_for_crop(self, *, crop: str, district: str | None, limit: int = 30) -> list[MarketPrice]:
        query = select(MarketPrice).where(MarketPrice.crop == crop)
        if district is not None:
            query = query.where(MarketPrice.district == district)
        return list(
            self.db.scalars(query.order_by(MarketPrice.updated_at.desc()).limit(limit)).all()
        )
