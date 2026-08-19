from __future__ import annotations

import logging
from math import atan2, cos, radians, sin, sqrt

import httpx

from app.core.config import settings
from app.providers.geocoding import USER_AGENT

logger = logging.getLogger(__name__)


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = radians(lat1), radians(lat2)
    dp = radians(lat2 - lat1)
    dl = radians(lon2 - lon1)
    a = sin(dp / 2) ** 2 + cos(p1) * cos(p2) * sin(dl / 2) ** 2
    return round(2 * r * atan2(sqrt(a), sqrt(1 - a)), 1)


def locationiq_geocode(query: str, *, client: httpx.Client | None = None) -> list[tuple[str, float, float]]:
    key = settings.locationiq_api_key
    if not key or len(query.strip()) < 2:
        return []
    params = {"key": key, "q": f"{query}, India", "limit": 5, "format": "json"}
    headers = {"User-Agent": USER_AGENT, "Accept": "application/json"}
    try:
        if client is not None:
            response = client.get("https://api.locationiq.com/v1/search", params=params, headers=headers)
        else:
            with httpx.Client(timeout=settings.provider_http_timeout_seconds + 5, headers=headers) as owned:
                response = owned.get("https://api.locationiq.com/v1/search", params=params)
        response.raise_for_status()
        rows = response.json()
    except (httpx.HTTPError, ValueError, TypeError) as exc:
        logger.warning("LocationIQ search failed: %s", exc)
        return []
    if not isinstance(rows, list):
        return []
    places: list[tuple[str, float, float]] = []
    for row in rows:
        if not isinstance(row, dict):
            continue
        try:
            places.append((str(row.get("display_name") or query).split(",")[0], float(row["lat"]), float(row["lon"])))
        except (KeyError, TypeError, ValueError):
            continue
    return places
