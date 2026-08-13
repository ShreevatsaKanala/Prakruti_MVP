from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal

from sqlalchemy.orm import Session

from app.repositories.weather import WeatherRepository
from app.schemas.recommendation import WeatherContext


@dataclass(frozen=True)
class WeatherEvaluation:
    risk: str
    summary: str
    snapshot: dict[str, object] | None


class WeatherService:
    def __init__(self, db: Session) -> None:
        self.repo = WeatherRepository(db)

    def build_context(self, *, district: str | None, taluk: str | None, latitude, longitude) -> WeatherContext:
        record = self.repo.latest_for_location(district=district, taluk=taluk)
        if record is None:
            return WeatherContext(
                available=False,
                risk="unavailable",
                summary="Weather data was unavailable for this farm location.",
                snapshot=self._location_snapshot(district=district, taluk=taluk, latitude=latitude, longitude=longitude),
            )

        snapshot = self._record_snapshot(record, district=district, taluk=taluk, latitude=latitude, longitude=longitude)
        evaluation = self._evaluate(snapshot)
        return WeatherContext(available=True, risk=evaluation.risk, summary=evaluation.summary, snapshot=snapshot)

    def _location_snapshot(self, *, district: str | None, taluk: str | None, latitude, longitude) -> dict[str, object]:
        snapshot: dict[str, object] = {"district": district, "taluk": taluk}
        if latitude is not None or longitude is not None:
            snapshot["coordinates"] = {
                "latitude": str(latitude) if latitude is not None else None,
                "longitude": str(longitude) if longitude is not None else None,
            }
        return snapshot

    def _record_snapshot(self, record, *, district: str | None, taluk: str | None, latitude, longitude) -> dict[str, object]:
        snapshot = self._location_snapshot(district=district, taluk=taluk, latitude=latitude, longitude=longitude)
        snapshot.update(
            {
                "forecast_date": record.forecast_date.isoformat() if record.forecast_date else None,
                "temperature": str(record.temperature) if record.temperature is not None else None,
                "rainfall": str(record.rainfall) if record.rainfall is not None else None,
                "humidity": str(record.humidity) if record.humidity is not None else None,
                "wind_speed": str(record.wind_speed) if record.wind_speed is not None else None,
                "source": record.source,
            }
        )
        return snapshot

    def _evaluate(self, snapshot: dict[str, object]) -> WeatherEvaluation:
        temperature = self._decimal(snapshot.get("temperature"))
        rainfall = self._decimal(snapshot.get("rainfall"))
        humidity = self._decimal(snapshot.get("humidity"))

        notes: list[str] = []
        risk_points = 0

        if temperature is not None:
            if Decimal("22") <= temperature <= Decimal("32"):
                notes.append(f"temperature {temperature}C is favorable")
                risk_points += 0
            elif Decimal("18") <= temperature <= Decimal("36"):
                notes.append(f"temperature {temperature}C is acceptable")
                risk_points += 1
            else:
                notes.append(f"temperature {temperature}C is stressful")
                risk_points += 3

        if rainfall is not None:
            if rainfall <= Decimal("2"):
                notes.append(f"rainfall {rainfall}mm is low")
                risk_points += 2
            elif rainfall <= Decimal("8"):
                notes.append(f"rainfall {rainfall}mm is supportive")
            else:
                notes.append(f"rainfall {rainfall}mm is heavy")
                risk_points += 2

        if humidity is not None:
            if Decimal("45") <= humidity <= Decimal("85"):
                notes.append(f"humidity {humidity}% is balanced")
            elif humidity < Decimal("35") or humidity > Decimal("90"):
                notes.append(f"humidity {humidity}% is stressful")
                risk_points += 1

        if risk_points >= 4:
            risk = "high"
        elif risk_points >= 2:
            risk = "medium"
        else:
            risk = "low"

        summary = ", ".join(notes) if notes else "Weather conditions available but limited"
        return WeatherEvaluation(risk=risk, summary=summary, snapshot=snapshot)

    def _decimal(self, value: object) -> Decimal | None:
        if value is None:
            return None
        return Decimal(str(value))