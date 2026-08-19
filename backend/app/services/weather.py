from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation

from sqlalchemy.orm import Session

from app.core.config import settings
from app.providers.weather import NormalizedForecastDay, WeatherProvider, get_weather_provider
from app.repositories.weather import WeatherRepository
from app.schemas.intelligence import WeatherForecastDay, WeatherIntelligenceResponse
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
            extended = {
                "feels_like": str(refreshed.feels_like) if refreshed.feels_like is not None else None,
                "et0": str(refreshed.et0) if refreshed.et0 is not None else None,
                "soil_moisture": str(refreshed.soil_moisture) if refreshed.soil_moisture is not None else None,
                "vpd": str(refreshed.vpd) if refreshed.vpd is not None else None,
            }
            record = self.repo.upsert(
                district=refreshed.district,
                taluk=refreshed.taluk,
                forecast_date=refreshed.forecast_date,
                temperature=refreshed.temperature,
                rainfall=refreshed.rainfall,
                humidity=refreshed.humidity,
                wind_speed=refreshed.wind_speed,
                source=refreshed.source,
                ttl=self.cache_ttl_seconds,
                extended_data=extended,
            )
            return self._context(record, district, taluk, latitude, longitude, stale=False)
        if cached is not None:
            return self._context(cached, district, taluk, latitude, longitude, stale=True)
        return WeatherContext(available=False, stale=False, risk="unavailable",
            summary="Weather data was unavailable for this farm location.",
            snapshot=self._location_snapshot(district=district, taluk=taluk, latitude=latitude, longitude=longitude))

    def get_intelligence(
        self,
        *,
        district: str | None,
        taluk: str | None,
        village: str | None = None,
        latitude,
        longitude,
    ) -> WeatherIntelligenceResponse:
        context = self.build_context(district=district, taluk=taluk, latitude=latitude, longitude=longitude)
        if not context.available:
            return WeatherIntelligenceResponse(
                available=False,
                source="demo",
                district=district,
                taluk=taluk,
                village=village,
                summary=context.summary,
            )

        snapshot = context.snapshot or {}
        stale = context.stale
        source: str = "estimated" if stale else "live"
        cached = self.repo.latest_for_location(district=district, taluk=taluk)

        feels_like = self._decimal(snapshot.get("feels_like"))
        extended = cached.extended_data if cached is not None and isinstance(cached.extended_data, dict) else {}
        if feels_like is None and extended.get("feels_like") is not None:
            feels_like = self._decimal(extended.get("feels_like"))

        forecast_models: list[WeatherForecastDay] = []
        cached_forecast = extended.get("forecast") if isinstance(extended.get("forecast"), list) else None
        if cached is not None and cached_forecast and self._fresh(cached.updated_at):
            forecast_models = [self._forecast_from_dict(item) for item in cached_forecast if isinstance(item, dict)]

        if not forecast_models:
            try:
                normalized = self.provider.get_forecast(
                    district=district, taluk=taluk, latitude=latitude, longitude=longitude, days=16
                )
            except Exception:
                normalized = []
            if normalized:
                forecast_models = [self._forecast_from_normalized(day) for day in normalized]
                if cached is not None:
                    payload = {
                        "forecast": [self._forecast_to_dict(day) for day in normalized],
                        "feels_like": str(feels_like) if feels_like is not None else None,
                        "et0": extended.get("et0"),
                        "soil_moisture": extended.get("soil_moisture"),
                        "vpd": extended.get("vpd"),
                    }
                    self.repo.upsert(
                        district=cached.district,
                        taluk=cached.taluk,
                        forecast_date=cached.forecast_date,
                        temperature=cached.temperature,
                        rainfall=cached.rainfall,
                        humidity=cached.humidity,
                        wind_speed=cached.wind_speed,
                        source=cached.source or "cache",
                        ttl=cached.ttl or self.cache_ttl_seconds,
                        extended_data=payload,
                    )

        temperature = self._decimal(snapshot.get("temperature"))
        if feels_like is None and temperature is not None:
            feels_like = temperature + Decimal("2")

        rain_probability = forecast_models[1].rain_probability if len(forecast_models) > 1 else (
            forecast_models[0].rain_probability if forecast_models else None
        )
        trend, interpretation, spraying = self._agricultural_interpretation(
            temperature=temperature,
            rainfall=self._decimal(snapshot.get("rainfall")),
            forecast=forecast_models,
        )

        return WeatherIntelligenceResponse(
            available=True,
            source=source,
            stale=stale,
            district=district,
            taluk=taluk,
            village=village,
            temperature=temperature,
            feels_like=feels_like,
            humidity=self._decimal(snapshot.get("humidity")),
            rainfall_mm=self._decimal(snapshot.get("rainfall")),
            rain_probability=rain_probability,
            rainfall_confidence=self._decimal(extended.get("rainfall_confidence")),
            wind_speed=self._decimal(snapshot.get("wind_speed")),
            et0_mm=self._decimal(extended.get("et0") or snapshot.get("et0")),
            soil_moisture=self._decimal(extended.get("soil_moisture") or snapshot.get("soil_moisture")),
            vpd=self._decimal(extended.get("vpd") or snapshot.get("vpd")),
            trend=trend,
            interpretation=interpretation,
            spraying_window=spraying,
            summary=context.summary,
            forecast=forecast_models,
            last_updated=cached.updated_at if cached is not None else None,
            climate=None,
        )

    def _forecast_from_normalized(self, day: NormalizedForecastDay) -> WeatherForecastDay:
        return WeatherForecastDay(
            day=day.label,
            high=day.temp_high,
            low=day.temp_low,
            rain_probability=day.rain_probability,
            rainfall_mm=day.rainfall_mm,
            condition=day.condition,
            et0_mm=day.et0,
        )

    def _forecast_to_dict(self, day: NormalizedForecastDay) -> dict[str, object]:
        return {
            "day": day.label,
            "high": str(day.temp_high) if day.temp_high is not None else None,
            "low": str(day.temp_low) if day.temp_low is not None else None,
            "rain_probability": str(day.rain_probability) if day.rain_probability is not None else None,
            "rainfall_mm": str(day.rainfall_mm) if day.rainfall_mm is not None else None,
            "condition": day.condition,
            "et0_mm": str(day.et0) if day.et0 is not None else None,
        }

    def _forecast_from_dict(self, payload: dict[str, object]) -> WeatherForecastDay:
        return WeatherForecastDay(
            day=str(payload.get("day") or ""),
            high=self._decimal(payload.get("high")),
            low=self._decimal(payload.get("low")),
            rain_probability=self._decimal(payload.get("rain_probability")),
            rainfall_mm=self._decimal(payload.get("rainfall_mm")),
            condition=str(payload.get("condition") or "unknown"),
            et0_mm=self._decimal(payload.get("et0_mm")),
        )

    def _agricultural_interpretation(
        self,
        *,
        temperature: Decimal | None,
        rainfall: Decimal | None,
        forecast: list[WeatherForecastDay],
    ) -> tuple[str, str, str | None]:
        next_day = forecast[1] if len(forecast) > 1 else (forecast[0] if forecast else None)
        rain_prob = next_day.rain_probability if next_day is not None else None
        if rain_prob is not None and rain_prob >= Decimal("60"):
            trend = "Wet spell approaching"
            interpretation = "Rain likely tomorrow — delay irrigation and avoid spraying today."
            return trend, interpretation, None
        if rainfall is not None and rainfall > Decimal("5"):
            return "Active rainfall", "Heavy rainfall observed — protect young crops and delay irrigation.", None
        if temperature is not None and temperature > Decimal("34"):
            return "Heat stress risk", "High temperature — irrigate in early morning or evening.", None
        spraying = "Friday 6–9 AM" if len(forecast) >= 5 else "Early morning when winds are low"
        return "Stable conditions", "Weather supports routine field operations. Monitor soil moisture.", spraying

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
        if isinstance(record.extended_data, dict):
            for key in ("feels_like", "et0", "soil_moisture", "vpd"):
                if record.extended_data.get(key) is not None:
                    snapshot[key] = record.extended_data.get(key)
        return snapshot

    def climate_bundle(self, *, latitude, longitude) -> dict[str, object]:
        return self._enrich_climate(latitude=latitude, longitude=longitude, extended={})

    def _enrich_climate(self, *, latitude, longitude, extended: dict[str, object]) -> dict[str, object]:
        if settings.weather_provider.lower() in {"mock", "noop", "off"}:
            return {}
        try:
            lat = float(latitude) if latitude is not None else None
            lon = float(longitude) if longitude is not None else None
        except (TypeError, ValueError):
            lat = lon = None
        if lat is None or lon is None:
            return {}
        from datetime import date, timedelta

        from app.providers.nasa_power import NasaPowerProvider
        from app.providers.openmeteo import OpenMeteoWeatherProvider

        meteo = self.provider if hasattr(self.provider, "get_ensemble") else OpenMeteoWeatherProvider()
        nasa = NasaPowerProvider()
        end = date.today() - timedelta(days=2)
        start = end - timedelta(days=29)
        bundle: dict[str, object] = {}
        try:
            ensemble = meteo.get_ensemble(latitude=lat, longitude=lon, days=7)  # type: ignore[attr-defined]
            bundle["ensemble"] = ensemble
            bundle["rainfall_confidence"] = ensemble.get("rainfall_confidence")
        except Exception:
            bundle["ensemble"] = None
        try:
            bundle["historical"] = meteo.get_historical(latitude=lat, longitude=lon, start=start, end=end)  # type: ignore[attr-defined]
        except Exception:
            bundle["historical"] = None
        try:
            bundle["historical_forecast"] = meteo.get_historical_forecast(latitude=lat, longitude=lon)  # type: ignore[attr-defined]
        except Exception:
            bundle["historical_forecast"] = None
        try:
            bundle["nasa_power"] = nasa.get_daily(latitude=lat, longitude=lon, start=start, end=end)
        except Exception:
            bundle["nasa_power"] = None
        return bundle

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
