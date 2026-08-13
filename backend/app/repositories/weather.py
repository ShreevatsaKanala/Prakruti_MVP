from __future__ import annotations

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
                .order_by(WeatherCache.forecast_date.desc(), WeatherCache.created_at.desc())
            )
            if exact_match is not None:
                return exact_match

        return self.db.scalar(
            select(WeatherCache)
            .where(WeatherCache.district == district)
            .order_by(WeatherCache.forecast_date.desc(), WeatherCache.created_at.desc())
        )