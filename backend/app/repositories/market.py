from __future__ import annotations

from datetime import datetime, timezone
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.entities import MarketPrice
from app.providers.market import crop_lookup_names


class MarketRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def latest_for_crop(
        self,
        *,
        crop: str,
        district: str | None,
        allow_other_districts: bool = False,
    ) -> MarketPrice | None:
        names = crop_lookup_names(crop)
        query = select(MarketPrice).where(MarketPrice.crop.in_(names), MarketPrice.price.isnot(None))
        if district is not None and not allow_other_districts:
            query = query.where(MarketPrice.district == district)
        return self.db.scalar(query.order_by(MarketPrice.updated_at.desc()))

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
        min_price: Decimal | None = None,
        max_price: Decimal | None = None,
        variety: str | None = None,
        grade: str | None = None,
        price_date=None,
    ) -> MarketPrice:
        record = MarketPrice(
            crop=crop,
            mandi=mandi,
            district=district,
            price=price,
            arrival=arrival,
            msp=msp,
            source=source,
            min_price=min_price,
            max_price=max_price,
            variety=variety,
            grade=grade,
            price_date=price_date,
        )
        self.db.add(record)
        self.db.flush()
        return record

    def upsert(self, *, crop: str, mandi: str | None, district: str | None,
               price: Decimal | None, arrival: Decimal | None, msp: Decimal | None,
               source: str,
               min_price: Decimal | None = None,
               max_price: Decimal | None = None,
               variety: str | None = None,
               grade: str | None = None,
               price_date=None) -> MarketPrice:
        return self.insert_price(
            crop=crop,
            mandi=mandi,
            district=district,
            price=price,
            arrival=arrival,
            msp=msp,
            source=source,
            min_price=min_price,
            max_price=max_price,
            variety=variety,
            grade=grade,
            price_date=price_date,
        )

    def history_for_crop(self, *, crop: str, district: str | None, limit: int = 30) -> list[MarketPrice]:
        names = crop_lookup_names(crop)
        query = select(MarketPrice).where(MarketPrice.crop.in_(names))
        if district is not None:
            query = query.where(MarketPrice.district == district)
        return list(
            self.db.scalars(query.order_by(MarketPrice.updated_at.desc()).limit(limit)).all()
        )
