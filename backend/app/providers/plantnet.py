from __future__ import annotations

import logging

import httpx

from app.core.config import settings
from app.providers.geocoding import USER_AGENT

logger = logging.getLogger(__name__)

PLANTNET_URL = "https://my-api.plantnet.org/v2/identify/all"


def identify_plant(image_bytes: bytes, filename: str = "leaf.jpg", content_type: str = "image/jpeg") -> dict[str, object]:
    key = settings.plantnet_api_key
    if not key:
        return {"available": False, "source": "plantnet", "error": "missing-key"}
    files = {"images": (filename, image_bytes, content_type or "image/jpeg")}
    data = {"organs": "leaf"}
    try:
        with httpx.Client(timeout=settings.provider_http_timeout_seconds + 25) as client:
            response = client.post(
                PLANTNET_URL,
                params={"api-key": key},
                files=files,
                data=data,
                headers={"User-Agent": USER_AGENT},
            )
        response.raise_for_status()
        payload = response.json()
    except (httpx.HTTPError, ValueError, TypeError) as exc:
        logger.warning("PlantNet identify failed: %s", exc)
        return {"available": False, "source": "plantnet", "error": str(exc)}

    results = payload.get("results") if isinstance(payload, dict) else None
    if not isinstance(results, list) or not results:
        return {"available": False, "source": "plantnet"}
    top = results[0] if isinstance(results[0], dict) else {}
    species = top.get("species") if isinstance(top.get("species"), dict) else {}
    scientific = str(species.get("scientificNameWithoutAuthor") or species.get("scientificName") or "Unknown")
    common = species.get("commonNames") if isinstance(species.get("commonNames"), list) else []
    score = top.get("score")
    return {
        "available": True,
        "source": "plantnet",
        "scientific_name": scientific,
        "common_name": str(common[0]) if common else scientific,
        "score": round(float(score) * 100, 1) if score is not None else None,
        "gbif": species.get("gbif"),
    }
