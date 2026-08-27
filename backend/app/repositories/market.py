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

    def latest_for_crops(
        self,
        *,
        crops: list[str],
        district: str | None,
    ) -> dict[str, MarketPrice]:
        """Batch fetch latest price for multiple crops in a single query."""
        if not crops:
            return {}
        all_names: list[str] = []
        crop_to_names: dict[str, list[str]] = {}
        for crop in crops:
            names = crop_lookup_names(crop)
            crop_to_names[crop] = names
            all_names.extend(names)
        if not all_names:
            return {}
        query = (
            select(MarketPrice)
            .where(MarketPrice.crop.in_(all_names), MarketPrice.price.isnot(None))
        )
        if district is not None:
            query = query.where(MarketPrice.district == district)
        rows = list(
            self.db.scalars(query.order_by(MarketPrice.updated_at.desc())).all()
        )
        # Pick the freshest record per requested crop
        result: dict[str, MarketPrice] = {}
        seen_crops: set[str] = set()
        for row in rows:
            for crop in crops:
                if crop not in seen_crops and row.crop in crop_to_names.get(crop, []):
                    result[crop] = row
                    seen_crops.add(crop)
                    break
        return result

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

    def history_for_crops(self, *, crops: list[str], district: str | None, limit_per_crop: int = 30) -> dict[str, list[MarketPrice]]:
        """Batch fetch history for multiple crops in a single query."""
        if not crops:
            return {}
        all_names: list[str] = []
        crop_to_names: dict[str, list[str]] = {}
        for crop in crops:
            names = crop_lookup_names(crop)
            crop_to_names[crop] = names
            all_names.extend(names)
        if not all_names:
            return {}
        # Fetch more rows than needed since we filter in Python
        query = select(MarketPrice).where(MarketPrice.crop.in_(all_names))
        if district is not None:
            query = query.where(MarketPrice.district == district)
        rows = list(
            self.db.scalars(
                query.order_by(MarketPrice.updated_at.desc()).limit(limit_per_crop * len(crops))
            ).all()
        )
        result: dict[str, list[MarketPrice]] = {crop: [] for crop in crops}
        for row in rows:
            for crop in crops:
                if row.crop in crop_to_names.get(crop, []) and len(result[crop]) < limit_per_crop:
                    result[crop].append(row)
        return result
