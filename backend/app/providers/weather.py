from __future__ import annotations

import logging
from dataclasses import dataclass
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation
from typing import Protocol

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class NormalizedForecastDay:
    forecast_date: datetime
    label: str
    temp_high: Decimal | None
    temp_low: Decimal | None
    rain_probability: Decimal | None
    rainfall_mm: Decimal | None
    condition: str
    et0: Decimal | None = None


@dataclass(frozen=True)
class NormalizedWeather:
    district: str
    taluk: str | None
    forecast_date: datetime
    temperature: Decimal | None
    rainfall: Decimal | None
    humidity: Decimal | None
    wind_speed: Decimal | None
    source: str
    feels_like: Decimal | None = None
    et0: Decimal | None = None
    soil_moisture: Decimal | None = None
    vpd: Decimal | None = None


class WeatherProvider(Protocol):
    def get_weather(self, *, district: str | None, taluk: str | None, latitude, longitude) -> NormalizedWeather | None: ...

    def get_forecast(
        self, *, district: str | None, taluk: str | None, latitude, longitude, days: int = 7
    ) -> list[NormalizedForecastDay]: ...


class NoopWeatherProvider:
    def get_weather(self, *, district: str | None, taluk: str | None, latitude, longitude) -> NormalizedWeather | None:
        return None

    def get_forecast(self, *, district: str | None, taluk: str | None, latitude, longitude, days: int = 7) -> list[NormalizedForecastDay]:
        return []


class OpenWeatherProvider:
    """OpenWeatherMap current-weather adapter; coordinates are preferred."""

    def __init__(self, *, api_key: str | None = None, client: httpx.Client | None = None) -> None:
        self.api_key = api_key if api_key is not None else settings.openweather_api_key
        self.client = client

    def get_weather(self, *, district: str | None, taluk: str | None, latitude, longitude) -> NormalizedWeather | None:
        if not self.api_key or not district:
            return None
        try:
            lat, lon = self._coordinates(district, taluk, latitude, longitude)
            if lat is None or lon is None:
                return None
            response = self._get("https://api.openweathermap.org/data/2.5/weather", {
                "lat": str(lat), "lon": str(lon), "appid": self.api_key, "units": "metric"})
            response.raise_for_status()
            payload = response.json()
            main = payload.get("main") if isinstance(payload, dict) else None
            if not isinstance(main, dict):
                return None
            observed_at = datetime.fromtimestamp(int(payload.get("dt")), tz=timezone.utc) if payload.get("dt") else datetime.now(timezone.utc)
            rain = payload.get("rain") if isinstance(payload.get("rain"), dict) else {}
            wind = payload.get("wind") if isinstance(payload.get("wind"), dict) else {}
            return NormalizedWeather(district=district, taluk=taluk, forecast_date=observed_at,
                temperature=self._decimal(main.get("temp")), rainfall=self._decimal(rain.get("1h", 0)),
                humidity=self._decimal(main.get("humidity")), wind_speed=self._decimal(wind.get("speed")),
                source="openweather", feels_like=self._decimal(main.get("feels_like")))
        except (httpx.HTTPError, ValueError, TypeError, InvalidOperation) as exc:
            logger.warning("OpenWeather refresh failed: %s", exc)
            return None

    def get_forecast(self, *, district: str | None, taluk: str | None, latitude, longitude, days: int = 7) -> list[NormalizedForecastDay]:
        if not self.api_key or not district:
            return []
        try:
            lat, lon = self._coordinates(district, taluk, latitude, longitude)
            if lat is None or lon is None:
                return []
            response = self._get("https://api.openweathermap.org/data/2.5/forecast", {
                "lat": str(lat), "lon": str(lon), "appid": self.api_key, "units": "metric"})
            response.raise_for_status()
            payload = response.json()
            entries = payload.get("list") if isinstance(payload, dict) else None
            if not isinstance(entries, list):
                return []
            return self._aggregate_forecast(entries, days=days)
        except (httpx.HTTPError, ValueError, TypeError, InvalidOperation) as exc:
            logger.warning("OpenWeather forecast failed: %s", exc)
            return []

    def _aggregate_forecast(self, entries: list[object], *, days: int) -> list[NormalizedForecastDay]:
        buckets: dict[str, dict[str, object]] = {}
        for entry in entries:
            if not isinstance(entry, dict):
                continue
            dt = entry.get("dt")
            if dt is None:
                continue
            observed = datetime.fromtimestamp(int(dt), tz=timezone.utc)
            key = observed.date().isoformat()
            main = entry.get("main") if isinstance(entry.get("main"), dict) else {}
            rain = entry.get("rain") if isinstance(entry.get("rain"), dict) else {}
            weather = entry.get("weather") if isinstance(entry.get("weather"), list) else []
            condition = "Clear"
            if weather and isinstance(weather[0], dict) and weather[0].get("main"):
                condition = str(weather[0]["main"])
            pop = self._decimal(entry.get("pop"))
            temp = self._decimal(main.get("temp"))
            rain_mm = self._decimal(rain.get("3h", 0))
            bucket = buckets.get(key)
            if bucket is None:
                buckets[key] = {
                    "date": observed,
                    "label": observed.strftime("%a"),
                    "high": temp,
                    "low": temp,
                    "pop": pop,
                    "rain": rain_mm or Decimal("0"),
                    "condition": condition,
                }
            else:
                if temp is not None:
                    bucket["high"] = max(bucket["high"] or temp, temp)
                    bucket["low"] = min(bucket["low"] or temp, temp)
                if pop is not None:
                    bucket["pop"] = max(bucket["pop"] or pop, pop)
                if rain_mm is not None:
                    bucket["rain"] = (bucket["rain"] or Decimal("0")) + rain_mm
                if condition != "Clear":
                    bucket["condition"] = condition
        ordered = sorted(buckets.values(), key=lambda item: item["date"])
        result: list[NormalizedForecastDay] = []
        for item in ordered[:days]:
            pop = item["pop"]
            rain_prob = (pop * Decimal("100")) if pop is not None else None
            result.append(
                NormalizedForecastDay(
                    forecast_date=item["date"],
                    label=str(item["label"]),
                    temp_high=item["high"],
                    temp_low=item["low"],
                    rain_probability=rain_prob,
                    rainfall_mm=item["rain"],
                    condition=str(item["condition"]),
                )
            )
        return result

    def _coordinates(self, district, taluk, latitude, longitude):
        if latitude is not None and longitude is not None:
            return Decimal(str(latitude)), Decimal(str(longitude))
        response = self._get("https://api.openweathermap.org/geo/1.0/direct", {
            "q": f"{taluk + ',' if taluk else ''}{district},IN", "limit": 1, "appid": self.api_key})
        response.raise_for_status()
        results = response.json()
        if not isinstance(results, list) or not results or not isinstance(results[0], dict):
            return None, None
        return self._decimal(results[0].get("lat")), self._decimal(results[0].get("lon"))

    def _get(self, url: str, params: dict[str, object]) -> httpx.Response:
        if self.client is not None:
            return self.client.get(url, params=params)
        with httpx.Client(timeout=settings.provider_http_timeout_seconds) as client:
            return client.get(url, params=params)

    @staticmethod
    def _decimal(value) -> Decimal | None:
        return Decimal(str(value)) if value is not None else None


class HybridWeatherProvider:
    """Primary provider first; optional fallback if current/forecast returns empty."""

    def __init__(self, *, primary: WeatherProvider, fallback: WeatherProvider | None = None) -> None:
        self.primary = primary
        self.fallback = fallback

    def get_weather(self, *, district: str | None, taluk: str | None, latitude, longitude) -> NormalizedWeather | None:
        result = self.primary.get_weather(district=district, taluk=taluk, latitude=latitude, longitude=longitude)
        if result is not None:
            return result
        if self.fallback is None:
            return None
        return self.fallback.get_weather(district=district, taluk=taluk, latitude=latitude, longitude=longitude)

    def get_forecast(
        self, *, district: str | None, taluk: str | None, latitude, longitude, days: int = 7
    ) -> list[NormalizedForecastDay]:
        result = self.primary.get_forecast(
            district=district, taluk=taluk, latitude=latitude, longitude=longitude, days=days
        )
        if result:
            return result
        if self.fallback is None:
            return []
        return self.fallback.get_forecast(
            district=district, taluk=taluk, latitude=latitude, longitude=longitude, days=days
        )


def get_weather_provider() -> WeatherProvider:
    name = settings.weather_provider.lower()
    if name in {"mock", "noop", "off"}:
        return NoopWeatherProvider()

    from app.providers.openmeteo import OpenMeteoWeatherProvider

    openmeteo = OpenMeteoWeatherProvider()
    openweather = OpenWeatherProvider() if settings.openweather_api_key else None

    # Your .env sets WEATHER_PROVIDER=openweather — use that key as primary.
    if name == "openweather":
        if openweather is None:
            return openmeteo
        return HybridWeatherProvider(primary=openweather, fallback=openmeteo)
    if name in {"openmeteo", "open-meteo"}:
        return HybridWeatherProvider(primary=openmeteo, fallback=openweather) if openweather else openmeteo
    if name == "auto":
        if openweather is not None:
            return HybridWeatherProvider(primary=openweather, fallback=openmeteo)
        return openmeteo
    return NoopWeatherProvider()
