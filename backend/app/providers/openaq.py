from __future__ import annotations

import logging

import httpx

from app.core.config import settings
from app.providers.geocoding import USER_AGENT

logger = logging.getLogger(__name__)


def get_aqi(latitude: float, longitude: float) -> dict[str, object]:
    key = settings.openaq_api_key
    if not key:
        return {"available": False, "source": "openaq"}
    try:
        with httpx.Client(timeout=settings.provider_http_timeout_seconds + 10) as client:
            response = client.get(
                "https://api.openaq.org/v3/locations",
                params={"coordinates": f"{latitude},{longitude}", "radius": 25000, "limit": 1},
                headers={"X-API-Key": key, "User-Agent": USER_AGENT, "Accept": "application/json"},
            )
        response.raise_for_status()
        payload = response.json()
    except (httpx.HTTPError, ValueError, TypeError) as exc:
        logger.warning("OpenAQ failed: %s", exc)
        return {"available": False, "source": "openaq", "error": str(exc)}

    results = payload.get("results") if isinstance(payload, dict) else None
    if not isinstance(results, list) or not results or not isinstance(results[0], dict):
        return {"available": False, "source": "openaq"}
    loc = results[0]
    sensors = loc.get("sensors") if isinstance(loc.get("sensors"), list) else []
    pm25 = None
    for sensor in sensors:
        if not isinstance(sensor, dict):
            continue
        param = sensor.get("parameter") if isinstance(sensor.get("parameter"), dict) else {}
        if str(param.get("name") or "").lower() in {"pm25", "pm2.5"}:
            pm25 = sensor.get("latest", {}).get("value") if isinstance(sensor.get("latest"), dict) else None
            break
    label = "Moderate"
    try:
        value = float(pm25) if pm25 is not None else None
    except (TypeError, ValueError):
        value = None
    if value is not None:
        if value <= 30:
            label = "Good"
        elif value <= 60:
            label = "Satisfactory"
        elif value <= 90:
            label = "Moderate"
        else:
            label = "Poor"
    return {
        "available": True,
        "source": "openaq",
        "location": loc.get("name"),
        "pm25": value,
        "label": label,
    }


def get_flood_risk(latitude: float, longitude: float) -> dict[str, object]:
    try:
        with httpx.Client(timeout=settings.provider_http_timeout_seconds + 10) as client:
            response = client.get(
                "https://flood-api.open-meteo.com/v1/flood",
                params={
                    "latitude": latitude,
                    "longitude": longitude,
                    "daily": "river_discharge,river_discharge_mean",
                    "forecast_days": 3,
                },
                headers={"User-Agent": USER_AGENT, "Accept": "application/json"},
            )
        response.raise_for_status()
        payload = response.json()
    except (httpx.HTTPError, ValueError, TypeError) as exc:
        logger.warning("Open-Meteo flood failed: %s", exc)
        return {"available": False, "source": "open-meteo-flood", "error": str(exc)}

    daily = payload.get("daily") if isinstance(payload, dict) else {}
    discharge = daily.get("river_discharge") if isinstance(daily, dict) else None
    mean = daily.get("river_discharge_mean") if isinstance(daily, dict) else None
    d0 = discharge[0] if isinstance(discharge, list) and discharge else None
    m0 = mean[0] if isinstance(mean, list) and mean else None
    risk = "low"
    try:
        if d0 is not None and m0 not in (None, 0) and float(d0) > float(m0) * 1.5:
            risk = "elevated"
        if d0 is not None and m0 not in (None, 0) and float(d0) > float(m0) * 2.5:
            risk = "high"
    except (TypeError, ValueError):
        pass
    return {
        "available": True,
        "source": "open-meteo-flood",
        "discharge": d0,
        "mean": m0,
        "risk": risk,
    }
