from __future__ import annotations

import logging
from datetime import date, timedelta

import httpx

from app.core.config import settings
from app.providers.geocoding import USER_AGENT

logger = logging.getLogger(__name__)

EVALSCRIPT = """
//VERSION=3
function setup() {
  return {
    input: [{ bands: ["B04", "B08", "dataMask"] }],
    output: [{ id: "ndvi", bands: 1, sampleType: "FLOAT32" }, { id: "dataMask", bands: 1 }]
  };
}
function evaluatePixel(s) {
  let ndvi = (s.B08 - s.B04) / (s.B08 + s.B04);
  return { ndvi: [ndvi], dataMask: [s.dataMask] };
}
"""


def field_ndvi(latitude: float, longitude: float) -> dict[str, object]:
    if not settings.copernicus_client_id or not settings.copernicus_client_secret:
        return {"available": False, "source": "copernicus", "error": "missing-credentials"}
    try:
        token = _token()
        attempts = [
            {"days": 30, "delta": 0.02, "cloud": 40},
            {"days": 60, "delta": 0.04, "cloud": 60},
            {"days": 90, "delta": 0.06, "cloud": 90},
        ]
        for attempt in attempts:
            end = date.today()
            start = end - timedelta(days=attempt["days"])
            delta = attempt["delta"]
            bbox = [longitude - delta, latitude - delta, longitude + delta, latitude + delta]
            body = {
                "input": {
                    "bounds": {"bbox": bbox, "properties": {"crs": "http://www.opengis.net/def/crs/EPSG/0/4326"}},
                    "data": [
                        {
                            "type": "sentinel-2-l2a",
                            "dataFilter": {
                                "timeRange": {
                                    "from": f"{start.isoformat()}T00:00:00Z",
                                    "to": f"{end.isoformat()}T23:59:59Z",
                                },
                                "maxCloudCoverage": attempt["cloud"],
                            },
                        }
                    ],
                },
                "aggregation": {
                    "timeRange": {
                        "from": f"{start.isoformat()}T00:00:00Z",
                        "to": f"{end.isoformat()}T23:59:59Z",
                    },
                    "aggregationInterval": {"of": "P1D"},
                    "evalscript": EVALSCRIPT,
                    "resx": 20,
                    "resy": 20,
                },
            }
            with httpx.Client(timeout=settings.provider_http_timeout_seconds + 25) as client:
                response = client.post(
                    f"{settings.copernicus_base_url.rstrip('/')}/api/v1/statistics",
                    headers={"Authorization": f"Bearer {token}", "Accept": "application/json", "User-Agent": USER_AGENT},
                    json=body,
                )
            if response.status_code != 200:
                continue
            payload = response.json()
            value = _extract_mean(payload)
            if value is not None:
                label = "Unknown"
                if value >= 0.6:
                    label = "Vigorous"
                elif value >= 0.4:
                    label = "Moderate"
                elif value >= 0.2:
                    label = "Sparse"
                else:
                    label = "Bare / stressed"
                return {
                    "available": True,
                    "source": "copernicus-sentinel2",
                    "ndvi": round(value, 3),
                    "label": label,
                    "disclaimer": "Satellite-derived vegetation index, not a pest or disease diagnosis.",
                }
        return {"available": False, "source": "copernicus", "error": "no-cloud-free-scene"}
    except (httpx.HTTPError, ValueError, TypeError, KeyError) as exc:
        logger.warning("Copernicus NDVI failed: %s", exc)
        return {"available": False, "source": "copernicus", "error": str(exc)}


def _extract_mean(payload: object) -> float | None:
    if not isinstance(payload, dict):
        return None
    data = payload.get("data")
    if not isinstance(data, list) or not data:
        return None
    for entry in data:
        if not isinstance(entry, dict):
            continue
        outputs = entry.get("outputs")
        if not isinstance(outputs, dict):
            continue
        ndvi = outputs.get("ndvi")
        if not isinstance(ndvi, dict):
            continue
        bands = ndvi.get("bands")
        if not isinstance(bands, dict):
            continue
        for band in bands.values():
            if not isinstance(band, dict):
                continue
            stats = band.get("stats") if isinstance(band.get("stats"), dict) else band
            mean = stats.get("mean")
            if isinstance(mean, (int, float)):
                return float(mean)
    return None


def _token() -> str:
    with httpx.Client(timeout=settings.provider_http_timeout_seconds + 10) as client:
        response = client.post(
            settings.copernicus_token_url,
            data={
                "grant_type": "client_credentials",
                "client_id": settings.copernicus_client_id,
                "client_secret": settings.copernicus_client_secret,
            },
            headers={"User-Agent": USER_AGENT},
        )
        response.raise_for_status()
        payload = response.json()
    token = payload.get("access_token") if isinstance(payload, dict) else None
    if not isinstance(token, str) or not token:
        raise ValueError("copernicus-token-missing")
    return token
