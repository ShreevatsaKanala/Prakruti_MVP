from __future__ import annotations

import logging
from dataclasses import dataclass

import httpx

from app.core.config import settings
from app.providers.geocoding import USER_AGENT

logger = logging.getLogger(__name__)

PIN_URL = "https://api.postalpincode.in/pincode/{pin}"


@dataclass(frozen=True)
class PincodePlace:
    pincode: str
    office: str
    district: str | None
    taluk: str | None
    state: str | None
    block: str | None


def lookup_pincode(pin: str, *, client: httpx.Client | None = None) -> list[PincodePlace]:
    digits = "".join(ch for ch in pin if ch.isdigit())
    if len(digits) != 6:
        return []
    url = PIN_URL.format(pin=digits)
    headers = {"User-Agent": USER_AGENT, "Accept": "application/json"}
    try:
        if client is not None:
            response = client.get(url, headers=headers)
        else:
            with httpx.Client(timeout=settings.provider_http_timeout_seconds, headers=headers) as owned:
                response = owned.get(url)
        response.raise_for_status()
        payload = response.json()
    except (httpx.HTTPError, ValueError, TypeError) as exc:
        logger.warning("India Post PIN lookup failed: %s", exc)
        return []

    rows = payload if isinstance(payload, list) else [payload]
    offices: list[PincodePlace] = []
    for row in rows:
        if not isinstance(row, dict) or str(row.get("Status", "")).lower() != "success":
            continue
        posts = row.get("PostOffice")
        if not isinstance(posts, list):
            continue
        for office in posts:
            if not isinstance(office, dict):
                continue
            offices.append(
                PincodePlace(
                    pincode=digits,
                    office=str(office.get("Name") or ""),
                    district=str(office.get("District") or "") or None,
                    taluk=str(office.get("Block") or office.get("Taluk") or "") or None,
                    state=str(office.get("State") or "") or None,
                    block=str(office.get("Block") or "") or None,
                )
            )
    return offices
