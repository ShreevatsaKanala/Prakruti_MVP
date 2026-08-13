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
class NormalizedWeather:
    district: str
    taluk: str | None
    forecast_date: datetime
    temperature: Decimal | None
    rainfall: Decimal | None
    humidity: Decimal | None
    wind_speed: Decimal | None
    source: str


class WeatherProvider(Protocol):
    def get_weather(self, *, district: str | None, taluk: str | None, latitude, longitude) -> NormalizedWeather | None: ...


class NoopWeatherProvider:
    def get_weather(self, *, district: str | None, taluk: str | None, latitude, longitude) -> NormalizedWeather | None:
        return None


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
                humidity=self._decimal(main.get("humidity")), wind_speed=self._decimal(wind.get("speed")), source="openweather")
        except (httpx.HTTPError, ValueError, TypeError, InvalidOperation) as exc:
            logger.warning("OpenWeather refresh failed: %s", exc)
            return None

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


def get_weather_provider() -> WeatherProvider:
    return OpenWeatherProvider() if settings.weather_provider.lower() == "openweather" else NoopWeatherProvider()
