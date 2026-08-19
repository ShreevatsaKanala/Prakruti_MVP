from __future__ import annotations

import logging
from datetime import date

import httpx

from app.core.config import settings
from app.providers.geocoding import USER_AGENT

logger = logging.getLogger(__name__)

NASA_URL = "https://power.larc.nasa.gov/api/temporal/daily/point"


class NasaPowerProvider:
    def __init__(self, *, client: httpx.Client | None = None) -> None:
        self.client = client

    def get_daily(self, *, latitude: float, longitude: float, start: date, end: date) -> dict[str, object]:
        params = {
            "parameters": "T2M,T2M_MAX,T2M_MIN,PRECTOTCORR,RH2M,WS2M,ALLSKY_SFC_SW_DWN,EVLAND",
            "community": "ag",
            "longitude": longitude,
            "latitude": latitude,
            "start": start.strftime("%Y%m%d"),
            "end": end.strftime("%Y%m%d"),
            "format": "JSON",
        }
        headers = {"User-Agent": USER_AGENT, "Accept": "application/json"}
        try:
            if self.client is not None:
                response = self.client.get(NASA_URL, params=params, headers=headers)
            else:
                with httpx.Client(timeout=settings.provider_http_timeout_seconds + 20, headers=headers) as owned:
                    response = owned.get(NASA_URL, params=params)
            response.raise_for_status()
            payload = response.json()
        except (httpx.HTTPError, ValueError, TypeError) as exc:
            logger.warning("NASA POWER failed: %s", exc)
            return {"available": False, "source": "nasa-power", "error": str(exc)}

        properties = payload.get("properties") if isinstance(payload, dict) else None
        parameter = properties.get("parameter") if isinstance(properties, dict) else None
        if not isinstance(parameter, dict):
            return {"available": False, "source": "nasa-power"}

        def series(key: str) -> dict[str, float]:
            raw = parameter.get(key)
            if not isinstance(raw, dict):
                return {}
            out: dict[str, float] = {}
            for day, value in raw.items():
                try:
                    number = float(value)
                except (TypeError, ValueError):
                    continue
                if number <= -900:
                    continue
                out[str(day)] = number
            return out

        rain = series("PRECTOTCORR")
        tmax = series("T2M_MAX")
        return {
            "available": True,
            "source": "nasa-power",
            "start": start.isoformat(),
            "end": end.isoformat(),
            "rainfall_total_mm": round(sum(rain.values()), 2) if rain else None,
            "temp_max_avg": round(sum(tmax.values()) / len(tmax), 2) if tmax else None,
            "solar_avg": _avg(series("ALLSKY_SFC_SW_DWN")),
            "humidity_avg": _avg(series("RH2M")),
            "wind_avg": _avg(series("WS2M")),
            "parameters": parameter,
        }


def _avg(values: dict[str, float]) -> float | None:
    if not values:
        return None
    return round(sum(values.values()) / len(values), 2)
