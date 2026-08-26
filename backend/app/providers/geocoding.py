from __future__ import annotations

import logging
from dataclasses import dataclass
from functools import lru_cache

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)

USER_AGENT = "PrakrutiFarmIntelligence/1.0 (https://prakruti.local)"


@dataclass(frozen=True)
class GeoPlace:
    name: str
    latitude: float
    longitude: float
    district: str | None
    taluk: str | None
    state: str | None
    country: str | None
    source: str


def _get(client: httpx.Client | None, url: str, params: dict[str, object] | None = None) -> httpx.Response:
    headers = {"User-Agent": USER_AGENT, "Accept": "application/json"}
    if client is not None:
        return client.get(url, params=params, headers=headers)
    with httpx.Client(timeout=settings.provider_http_timeout_seconds + 5, headers=headers) as owned:
        return owned.get(url, params=params)


@lru_cache(maxsize=256)
def _geocode_cached(query: str) -> list[GeoPlace]:
    """Cached geocoding lookup (ignores client parameter)."""
    for fn in (_locationiq_geocode, _open_meteo_geocode, _photon_geocode, _nominatim_geocode):
        try:
            places = fn(query, None)
            if places:
                return places
        except (httpx.HTTPError, ValueError, TypeError, KeyError) as exc:
            logger.warning("Geocoder %s failed: %s", fn.__name__, exc)
    return []


def geocode_place(query: str, *, client: httpx.Client | None = None) -> list[GeoPlace]:
    cleaned = query.strip()
    if len(cleaned) < 2:
        return []
    if client is not None:
        return _geocode_uncached(cleaned, client)
    return _geocode_cached(cleaned)


def _geocode_uncached(query: str, client: httpx.Client | None) -> list[GeoPlace]:
    for fn in (_locationiq_geocode, _open_meteo_geocode, _photon_geocode, _nominatim_geocode):
        try:
            places = fn(query, client)
            if places:
                return places
        except (httpx.HTTPError, ValueError, TypeError, KeyError) as exc:
            logger.warning("Geocoder %s failed: %s", fn.__name__, exc)
    return []


def resolve_coordinates(
    *,
    district: str | None,
    taluk: str | None,
    village: str | None = None,
    latitude=None,
    longitude=None,
    client: httpx.Client | None = None,
) -> tuple[float, float] | None:
    if latitude is not None and longitude is not None:
        try:
            return float(latitude), float(longitude)
        except (TypeError, ValueError):
            pass
    parts = [part for part in (village, taluk, district, "Karnataka", "India") if part]
    if not parts:
        return None
    places = geocode_place(", ".join(parts), client=client)
    if not places:
        return None
    return places[0].latitude, places[0].longitude


def _locationiq_geocode(query: str, client: httpx.Client | None) -> list[GeoPlace]:
    from app.providers.locationiq import locationiq_geocode

    rows = locationiq_geocode(query, client=client)
    return [
        GeoPlace(
            name=name,
            latitude=lat,
            longitude=lon,
            district=None,
            taluk=None,
            state=None,
            country="India",
            source="locationiq",
        )
        for name, lat, lon in rows
    ]


def _open_meteo_geocode(query: str, client: httpx.Client | None) -> list[GeoPlace]:
    response = _get(
        client,
        "https://geocoding-api.open-meteo.com/v1/search",
        {"name": query, "count": 6, "language": "en", "country": "IN", "format": "json"},
    )
    response.raise_for_status()
    payload = response.json()
    rows = payload.get("results") if isinstance(payload, dict) else None
    if not isinstance(rows, list):
        return []
    places: list[GeoPlace] = []
    for row in rows:
        if not isinstance(row, dict) or row.get("latitude") is None:
            continue
        places.append(
            GeoPlace(
                name=str(row.get("name") or query),
                latitude=float(row["latitude"]),
                longitude=float(row["longitude"]),
                district=str(row.get("admin2") or row.get("admin1") or "") or None,
                taluk=str(row.get("admin3") or "") or None,
                state=str(row.get("admin1") or "") or None,
                country=str(row.get("country") or "India"),
                source="open-meteo",
            )
        )
    return places


def _photon_geocode(query: str, client: httpx.Client | None) -> list[GeoPlace]:
    response = _get(client, "https://photon.komoot.io/api/", {"q": f"{query}, India", "limit": 5})
    response.raise_for_status()
    payload = response.json()
    features = payload.get("features") if isinstance(payload, dict) else None
    if not isinstance(features, list):
        return []
    places: list[GeoPlace] = []
    for feature in features:
        if not isinstance(feature, dict):
            continue
        geometry = feature.get("geometry") if isinstance(feature.get("geometry"), dict) else {}
        coords = geometry.get("coordinates")
        props = feature.get("properties") if isinstance(feature.get("properties"), dict) else {}
        if not isinstance(coords, list) or len(coords) < 2:
            continue
        places.append(
            GeoPlace(
                name=str(props.get("name") or query),
                latitude=float(coords[1]),
                longitude=float(coords[0]),
                district=str(props.get("county") or props.get("city") or "") or None,
                taluk=str(props.get("district") or "") or None,
                state=str(props.get("state") or "") or None,
                country=str(props.get("country") or "India"),
                source="photon",
            )
        )
    return places


def _nominatim_geocode(query: str, client: httpx.Client | None) -> list[GeoPlace]:
    response = _get(
        client,
        "https://nominatim.openstreetmap.org/search",
        {"q": f"{query}, India", "format": "json", "limit": 5, "addressdetails": 1},
    )
    response.raise_for_status()
    rows = response.json()
    if not isinstance(rows, list):
        return []
    places: list[GeoPlace] = []
    for row in rows:
        if not isinstance(row, dict):
            continue
        address = row.get("address") if isinstance(row.get("address"), dict) else {}
        places.append(
            GeoPlace(
                name=str(row.get("display_name") or query).split(",")[0],
                latitude=float(row["lat"]),
                longitude=float(row["lon"]),
                district=str(address.get("state_district") or address.get("county") or "") or None,
                taluk=str(address.get("city_district") or address.get("town") or "") or None,
                state=str(address.get("state") or "") or None,
                country=str(address.get("country") or "India"),
                source="nominatim",
            )
        )
    return places
