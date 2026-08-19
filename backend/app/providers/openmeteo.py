from __future__ import annotations

import logging
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal

import httpx

from app.core.config import settings
from app.providers.geocoding import USER_AGENT, resolve_coordinates
from app.providers.weather import NormalizedForecastDay, NormalizedWeather

logger = logging.getLogger(__name__)

FORECAST_URL = "https://api.open-meteo.com/v1/forecast"
ARCHIVE_URL = "https://archive-api.open-meteo.com/v1/archive"
PREVIOUS_RUNS_URL = "https://previous-runs-api.open-meteo.com/v1/forecast"
ENSEMBLE_URL = "https://ensemble-api.open-meteo.com/v1/ensemble"

WMO = {
    0: "Clear",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Fog",
    51: "Drizzle",
    61: "Rain",
    63: "Rain",
    65: "Heavy rain",
    71: "Snow",
    80: "Showers",
    95: "Thunderstorm",
}


def _decimal(value: object) -> Decimal | None:
    if value is None:
        return None
    try:
        return Decimal(str(value))
    except Exception:
        return None


def _get(client: httpx.Client | None, url: str, params: dict[str, object]) -> dict[str, object]:
    headers = {"User-Agent": USER_AGENT, "Accept": "application/json"}
    if client is not None:
        response = client.get(url, params=params, headers=headers)
    else:
        with httpx.Client(timeout=settings.provider_http_timeout_seconds + 15, headers=headers) as owned:
            response = owned.get(url, params=params)
    response.raise_for_status()
    payload = response.json()
    return payload if isinstance(payload, dict) else {}


class OpenMeteoWeatherProvider:
    def __init__(self, *, client: httpx.Client | None = None) -> None:
        self.client = client

    def _coords(self, district, taluk, latitude, longitude) -> tuple[float, float] | None:
        return resolve_coordinates(
            district=district, taluk=taluk, village=None, latitude=latitude, longitude=longitude, client=self.client
        )

    def get_weather(self, *, district: str | None, taluk: str | None, latitude, longitude) -> NormalizedWeather | None:
        coords = self._coords(district, taluk, latitude, longitude)
        if coords is None:
            return None
        lat, lon = coords
        district_name = district or "Unknown"
        try:
            payload = _get(
                self.client,
                FORECAST_URL,
                {
                    "latitude": lat,
                    "longitude": lon,
                    "current": "temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,et0_fao_evapotranspiration,vapour_pressure_deficit",
                    "hourly": "soil_moisture_0_to_7cm",
                    "timezone": "Asia/Kolkata",
                    "forecast_days": 1,
                },
            )
            current = payload.get("current") if isinstance(payload.get("current"), dict) else {}
            hourly = payload.get("hourly") if isinstance(payload.get("hourly"), dict) else {}
            soil_series = hourly.get("soil_moisture_0_to_7cm") if isinstance(hourly.get("soil_moisture_0_to_7cm"), list) else []
            soil = soil_series[0] if soil_series else None
            observed = datetime.now(timezone.utc)
            iso = current.get("time")
            if isinstance(iso, str):
                try:
                    observed = datetime.fromisoformat(iso.replace("Z", "+00:00"))
                except ValueError:
                    pass
            return NormalizedWeather(
                district=district_name,
                taluk=taluk,
                forecast_date=observed,
                temperature=_decimal(current.get("temperature_2m")),
                rainfall=_decimal(current.get("precipitation")),
                humidity=_decimal(current.get("relative_humidity_2m")),
                wind_speed=_decimal(current.get("wind_speed_10m")),
                source="open-meteo",
                feels_like=_decimal(current.get("temperature_2m")),
                et0=_decimal(current.get("et0_fao_evapotranspiration")),
                soil_moisture=_decimal(soil),
                vpd=_decimal(current.get("vapour_pressure_deficit")),
            )
        except (httpx.HTTPError, ValueError, TypeError) as exc:
            logger.warning("Open-Meteo current weather failed: %s", exc)
            return None

    def get_forecast(
        self, *, district: str | None, taluk: str | None, latitude, longitude, days: int = 16
    ) -> list[NormalizedForecastDay]:
        coords = self._coords(district, taluk, latitude, longitude)
        if coords is None:
            return []
        lat, lon = coords
        span = max(1, min(days, 16))
        try:
            payload = _get(
                self.client,
                FORECAST_URL,
                {
                    "latitude": lat,
                    "longitude": lon,
                    "daily": "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,et0_fao_evapotranspiration,wind_speed_10m_max",
                    "timezone": "Asia/Kolkata",
                    "forecast_days": span,
                },
            )
            daily = payload.get("daily") if isinstance(payload.get("daily"), dict) else {}
            times = daily.get("time") if isinstance(daily.get("time"), list) else []
            highs = daily.get("temperature_2m_max") if isinstance(daily.get("temperature_2m_max"), list) else []
            lows = daily.get("temperature_2m_min") if isinstance(daily.get("temperature_2m_min"), list) else []
            rain = daily.get("precipitation_sum") if isinstance(daily.get("precipitation_sum"), list) else []
            pop = daily.get("precipitation_probability_max") if isinstance(daily.get("precipitation_probability_max"), list) else []
            codes = daily.get("weather_code") if isinstance(daily.get("weather_code"), list) else []
            et0s = daily.get("et0_fao_evapotranspiration") if isinstance(daily.get("et0_fao_evapotranspiration"), list) else []
            result: list[NormalizedForecastDay] = []
            for index, raw in enumerate(times):
                try:
                    day = datetime.fromisoformat(str(raw)).replace(tzinfo=timezone.utc)
                except ValueError:
                    continue
                code = codes[index] if index < len(codes) else 0
                result.append(
                    NormalizedForecastDay(
                        forecast_date=day,
                        label=day.strftime("%a"),
                        temp_high=_decimal(highs[index] if index < len(highs) else None),
                        temp_low=_decimal(lows[index] if index < len(lows) else None),
                        rain_probability=_decimal(pop[index] if index < len(pop) else None),
                        rainfall_mm=_decimal(rain[index] if index < len(rain) else None),
                        condition=WMO.get(int(code) if code is not None else 0, "Unknown"),
                        et0=_decimal(et0s[index] if index < len(et0s) else None),
                    )
                )
            return result
        except (httpx.HTTPError, ValueError, TypeError) as exc:
            logger.warning("Open-Meteo forecast failed: %s", exc)
            return []

    def get_historical(self, *, latitude: float, longitude: float, start: date, end: date) -> dict[str, object]:
        try:
            payload = _get(
                self.client,
                ARCHIVE_URL,
                {
                    "latitude": latitude,
                    "longitude": longitude,
                    "start_date": start.isoformat(),
                    "end_date": end.isoformat(),
                    "daily": "temperature_2m_max,temperature_2m_min,precipitation_sum,et0_fao_evapotranspiration",
                    "hourly": "soil_moisture_0_to_7cm,relative_humidity_2m",
                    "timezone": "Asia/Kolkata",
                },
            )
            daily = payload.get("daily") if isinstance(payload.get("daily"), dict) else {}
            rain = [float(v) for v in daily.get("precipitation_sum") or [] if v is not None]
            tmax = [float(v) for v in daily.get("temperature_2m_max") or [] if v is not None]
            tmin = [float(v) for v in daily.get("temperature_2m_min") or [] if v is not None]
            et0 = [float(v) for v in daily.get("et0_fao_evapotranspiration") or [] if v is not None]
            return {
                "available": True,
                "source": "open-meteo-archive",
                "start": start.isoformat(),
                "end": end.isoformat(),
                "days": daily.get("time") or [],
                "precipitation_mm": rain,
                "temp_max_c": tmax,
                "temp_min_c": tmin,
                "et0_mm": et0,
                "rainfall_total_mm": round(sum(rain), 2) if rain else None,
                "temp_max_avg": round(sum(tmax) / len(tmax), 2) if tmax else None,
                "temp_min_avg": round(sum(tmin) / len(tmin), 2) if tmin else None,
            }
        except (httpx.HTTPError, ValueError, TypeError) as exc:
            logger.warning("Open-Meteo archive failed: %s", exc)
            return {"available": False, "source": "open-meteo-archive", "error": str(exc)}

    def get_historical_forecast(self, *, latitude: float, longitude: float, past_days: int = 7) -> dict[str, object]:
        try:
            payload = _get(
                self.client,
                PREVIOUS_RUNS_URL,
                {
                    "latitude": latitude,
                    "longitude": longitude,
                    "past_days": max(1, min(past_days, 14)),
                    "forecast_days": 1,
                    "daily": "temperature_2m_max,precipitation_sum",
                    "timezone": "Asia/Kolkata",
                },
            )
            return {"available": True, "source": "open-meteo-previous-runs", "daily": payload.get("daily") or {}}
        except (httpx.HTTPError, ValueError, TypeError) as exc:
            logger.warning("Open-Meteo previous-runs failed: %s", exc)
            return {"available": False, "source": "open-meteo-previous-runs", "error": str(exc)}

    def get_ensemble(self, *, latitude: float, longitude: float, days: int = 7) -> dict[str, object]:
        try:
            payload = _get(
                self.client,
                ENSEMBLE_URL,
                {
                    "latitude": latitude,
                    "longitude": longitude,
                    "forecast_days": max(1, min(days, 14)),
                    "daily": "precipitation_sum,et0_fao_evapotranspiration",
                    "timezone": "Asia/Kolkata",
                },
            )
            daily = payload.get("daily") if isinstance(payload.get("daily"), dict) else {}
            members: list[list[float]] = []
            for key, series in daily.items():
                if not str(key).startswith("precipitation_sum") or not isinstance(series, list):
                    continue
                members.append([float(v) if v is not None else 0.0 for v in series])
            if not members and isinstance(daily.get("precipitation_sum"), list):
                members.append([float(v) if v is not None else 0.0 for v in daily["precipitation_sum"]])
            tomorrow = [row[1] if len(row) > 1 else (row[0] if row else 0.0) for row in members]
            confidence = None
            if tomorrow:
                mean = sum(tomorrow) / len(tomorrow)
                wet = sum(1 for value in tomorrow if value >= 1.0)
                confidence = round(100 * wet / len(tomorrow), 1)
                spread = (sum((value - mean) ** 2 for value in tomorrow) / len(tomorrow)) ** 0.5
            else:
                mean = None
                spread = None
            return {
                "available": True,
                "source": "open-meteo-ensemble",
                "member_count": len(members),
                "rainfall_mean_mm": round(mean, 2) if mean is not None else None,
                "rainfall_spread_mm": round(spread, 2) if spread is not None else None,
                "rainfall_confidence": confidence,
                "daily": daily,
            }
        except (httpx.HTTPError, ValueError, TypeError) as exc:
            logger.warning("Open-Meteo ensemble failed: %s", exc)
            return {"available": False, "source": "open-meteo-ensemble", "error": str(exc)}
