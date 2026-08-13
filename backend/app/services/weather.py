from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation

from sqlalchemy.orm import Session

from app.core.config import settings
from app.providers.weather import WeatherProvider, get_weather_provider
from app.repositories.weather import WeatherRepository
from app.schemas.recommendation import WeatherContext


@dataclass(frozen=True)
class WeatherEvaluation:
    risk: str
    summary: str
    snapshot: dict[str, object] | None


class WeatherService:
    def __init__(self, db: Session, *, provider: WeatherProvider | None = None, cache_ttl_seconds: int | None = None) -> None:
        self.repo = WeatherRepository(db)
        self.provider = provider or get_weather_provider()
        self.cache_ttl_seconds = cache_ttl_seconds if cache_ttl_seconds is not None else settings.weather_cache_ttl_seconds

    def build_context(self, *, district: str | None, taluk: str | None, latitude, longitude) -> WeatherContext:
        cached = self.repo.latest_for_location(district=district, taluk=taluk)
        if cached is not None and self._fresh(cached.updated_at):
            return self._context(cached, district, taluk, latitude, longitude, stale=False)

        try:
            refreshed = self.provider.get_weather(district=district, taluk=taluk, latitude=latitude, longitude=longitude)
        except Exception:
            refreshed = None
        if refreshed is not None:
            record = self.repo.upsert(district=refreshed.district, taluk=refreshed.taluk, forecast_date=refreshed.forecast_date,
                temperature=refreshed.temperature, rainfall=refreshed.rainfall, humidity=refreshed.humidity,
                wind_speed=refreshed.wind_speed, source=refreshed.source, ttl=self.cache_ttl_seconds)
            return self._context(record, district, taluk, latitude, longitude, stale=False)
        if cached is not None:
            return self._context(cached, district, taluk, latitude, longitude, stale=True)
        return WeatherContext(available=False, stale=False, risk="unavailable",
            summary="Weather data was unavailable for this farm location.",
            snapshot=self._location_snapshot(district=district, taluk=taluk, latitude=latitude, longitude=longitude))

    def _fresh(self, updated_at: datetime) -> bool:
        if self.cache_ttl_seconds <= 0:
            return False
        if updated_at.tzinfo is None:
            updated_at = updated_at.replace(tzinfo=timezone.utc)
        return (datetime.now(timezone.utc) - updated_at).total_seconds() < self.cache_ttl_seconds

    def _context(self, record, district, taluk, latitude, longitude, *, stale: bool) -> WeatherContext:
        snapshot = self._record_snapshot(record, district=district, taluk=taluk, latitude=latitude, longitude=longitude, stale=stale)
        evaluation = self._evaluate(snapshot)
        prefix = "Using stale cached weather data. " if stale else ""
        return WeatherContext(available=True, stale=stale, risk=evaluation.risk, summary=prefix + evaluation.summary, snapshot=snapshot)

    def _location_snapshot(self, *, district, taluk, latitude, longitude) -> dict[str, object]:
        snapshot: dict[str, object] = {"district": district, "taluk": taluk}
        if latitude is not None or longitude is not None:
            snapshot["coordinates"] = {"latitude": str(latitude) if latitude is not None else None, "longitude": str(longitude) if longitude is not None else None}
        return snapshot

    def _record_snapshot(self, record, *, district, taluk, latitude, longitude, stale: bool) -> dict[str, object]:
        snapshot = self._location_snapshot(district=district, taluk=taluk, latitude=latitude, longitude=longitude)
        snapshot.update({"forecast_date": record.forecast_date.isoformat() if record.forecast_date else None,
            "temperature": str(record.temperature) if record.temperature is not None else None,
            "rainfall": str(record.rainfall) if record.rainfall is not None else None,
            "humidity": str(record.humidity) if record.humidity is not None else None,
            "wind_speed": str(record.wind_speed) if record.wind_speed is not None else None,
            "source": record.source, "cache_status": "stale" if stale else "fresh"})
        return snapshot

    def _evaluate(self, snapshot: dict[str, object]) -> WeatherEvaluation:
        temperature, rainfall, humidity = (self._decimal(snapshot.get(key)) for key in ("temperature", "rainfall", "humidity"))
        notes: list[str] = []; risk_points = 0
        if temperature is not None:
            if Decimal("22") <= temperature <= Decimal("32"): notes.append(f"temperature {temperature}C is favorable")
            elif Decimal("18") <= temperature <= Decimal("36"): notes.append(f"temperature {temperature}C is acceptable"); risk_points += 1
            else: notes.append(f"temperature {temperature}C is stressful"); risk_points += 3
        if rainfall is not None:
            if rainfall <= Decimal("2"): notes.append(f"rainfall {rainfall}mm is low"); risk_points += 2
            elif rainfall <= Decimal("8"): notes.append(f"rainfall {rainfall}mm is supportive")
            else: notes.append(f"rainfall {rainfall}mm is heavy"); risk_points += 2
        if humidity is not None and (humidity < Decimal("35") or humidity > Decimal("90")):
            notes.append(f"humidity {humidity}% is stressful"); risk_points += 1
        return WeatherEvaluation("high" if risk_points >= 4 else "medium" if risk_points >= 2 else "low", ", ".join(notes) or "Weather conditions available but limited", snapshot)

    @staticmethod
    def _decimal(value: object) -> Decimal | None:
        try: return Decimal(str(value)) if value is not None else None
        except (InvalidOperation, ValueError): return None
