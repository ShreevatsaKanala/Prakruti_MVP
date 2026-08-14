from __future__ import annotations

from datetime import datetime, timezone
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.entities import WeatherCache


class WeatherRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def latest_for_location(self, *, district: str | None, taluk: str | None) -> WeatherCache | None:
        if district is None:
            return None

        if taluk:
            exact_match = self.db.scalar(
                select(WeatherCache)
                .where(WeatherCache.district == district, WeatherCache.taluk == taluk)
                .order_by(WeatherCache.updated_at.desc(), WeatherCache.forecast_date.desc())
            )
            if exact_match is not None:
                return exact_match

        return self.db.scalar(
            select(WeatherCache)
            .where(WeatherCache.district == district)
            .order_by(WeatherCache.updated_at.desc(), WeatherCache.forecast_date.desc())
        )

    def upsert(self, *, district: str, taluk: str | None, forecast_date: datetime,
               temperature: Decimal | None, rainfall: Decimal | None, humidity: Decimal | None,
               wind_speed: Decimal | None, source: str, ttl: int, extended_data: dict | None = None) -> WeatherCache:
        record = self.latest_for_location(district=district, taluk=taluk)
        if record is None:
            record = WeatherCache(district=district, taluk=taluk)
            self.db.add(record)
        record.forecast_date = forecast_date
        record.temperature = temperature
        record.rainfall = rainfall
        record.humidity = humidity
        record.wind_speed = wind_speed
        record.source = source
        record.ttl = ttl
        if extended_data is not None:
            record.extended_data = extended_data
        record.updated_at = datetime.now(timezone.utc)
        self.db.flush()
        return record
