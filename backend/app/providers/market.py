from __future__ import annotations

import logging
from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal, InvalidOperation
from typing import Protocol

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)
DATA_GOV_IN_BASE = "https://api.data.gov.in/resource"
DATA_GOV_IN_HEADERS = {"User-Agent": "curl/8.0"}
ALIASES = {
    "paddy": ["Paddy(Common)", "Paddy", "Rice"],
    "rice": ["Rice", "Paddy(Common)", "Paddy"],
    "maize": ["Maize"],
    "cotton": ["Cotton"],
    "groundnut": ["Groundnut"],
    "millet": ["Ragi(Finger Millet)", "Ragi"],
    "ragi": ["Ragi(Finger Millet)", "Ragi"],
    "jowar": ["Jowar", "Jowar(Sorghum)"],
    "bajra": ["Bajra"],
    "sunflower": ["Sunflower"],
    "tomato": ["Tomato"],
    "onion": ["Onion"],
    "potato": ["Potato"],
    "chilli": ["Green Chilli", "Chilly Capsicum", "Chilli"],
    "pulses": ["Arhar (Tur/Red Gram)", "Moong(Green Gram)", "Urad"],
    "tur": ["Arhar (Tur/Red Gram)", "Tur"],
    "vegetables": ["Tomato", "Potato", "Onion"],
}

# Cache / intelligence lookups: recommendation engine stores "millet", Market tab asks "ragi".
CROP_EQUIVALENTS: dict[str, tuple[str, ...]] = {
    "ragi": ("ragi", "millet"),
    "millet": ("millet", "ragi"),
    "paddy": ("paddy", "rice"),
    "rice": ("rice", "paddy"),
    "tomato": ("tomato", "vegetables"),
    "onion": ("onion", "vegetables"),
    "potato": ("potato", "vegetables"),
}


def crop_lookup_names(crop: str) -> list[str]:
    key = crop.strip().lower()
    return list(CROP_EQUIVALENTS.get(key, (key,)))


@dataclass(frozen=True)
class NormalizedMarketPrice:
    crop: str
    mandi: str | None
    district: str | None
    price: Decimal | None
    arrival: Decimal | None
    msp: Decimal | None
    source: str
    price_date: datetime | None = None
    min_price: Decimal | None = None
    max_price: Decimal | None = None
    variety: str | None = None
    grade: str | None = None


class MarketProvider(Protocol):
    def get_prices(self, *, district: str | None, crops: list[str]) -> list[NormalizedMarketPrice]: ...


class NoopMarketProvider:
    def get_prices(self, *, district: str | None, crops: list[str]) -> list[NormalizedMarketPrice]:
        return []


def _row_get(row: dict, *names: str):
    """Case-insensitive row access.

    The current-daily resource returns lowercase record keys; the variety-wise
    resource returns Capitalized keys ("Modal_Price"). Never guess values.
    """
    lowered = {str(k).strip().lower(): v for k, v in row.items()}
    for name in names:
        value = lowered.get(name.lower())
        if value not in (None, ""):
            return value
    return None


class DataGovInMarketProvider:
    """data.gov.in Agmarknet adapter over two verified datasets.

    - CURRENT resource: rolling current-day snapshot (small coverage).
    - VARIETY resource: full variety-wise daily Agmarknet dump (2014→now).

    Both are DAILY government data — never real-time. The provider picks the
    latest arrival_date actually present in the API response; it never invents
    a date or price. MSP is not part of these datasets and stays unset.
    """

    _shared_client: httpx.Client | None = None

    def __init__(self, *, api_key: str | None = None, client: httpx.Client | None = None) -> None:
        self.api_key = api_key if api_key is not None else settings.data_gov_in_api_key
        self.client = client
        self.current_resource_id = settings.data_gov_in_current_resource_id
        self.variety_resource_id = settings.data_gov_in_variety_resource_id
        self.state = settings.data_gov_in_state

    def get_prices(self, *, district: str | None, crops: list[str]) -> list[NormalizedMarketPrice]:
        if not self.api_key or not district:
            return []
        results: list[NormalizedMarketPrice] = []
        for crop in crops:
            try:
                record = self._fetch_crop(district, crop)
                if record is not None:
                    results.append(record)
            except (httpx.HTTPError, ValueError, TypeError, InvalidOperation) as exc:
                logger.warning("data.gov.in market refresh failed for %s: %s", crop, exc)
        return results

    def _fetch_crop(self, district: str, crop: str) -> NormalizedMarketPrice | None:
        key = crop.lower()
        candidates = list(ALIASES.get(key, []))
        titled = crop.strip().title()
        if key not in {c.lower() for c in candidates}:
            candidates.append(titled)
            candidates.append(crop)
        seen: set[str] = set()

        # 1) Primary: current-daily snapshot filtered by district + commodity.
        for commodity in candidates:
            if not commodity or commodity.lower() in seen:
                continue
            seen.add(commodity.lower())
            response = self._get(
                self.current_resource_id,
                {
                    "api-key": self.api_key,
                    "format": "json",
                    "limit": 10,
                    "filters[district]": district,
                    "filters[commodity]": commodity,
                },
            )
            response.raise_for_status()
            parsed = self._pick_latest(
                response.json(),
                crop=crop,
                district=district,
                source="agmarknet_current",
            )
            if parsed is not None:
                return parsed

        # 2) Fallback: variety-wise dataset (full Agmarknet dump), newest first.
        #    Server-side sort is approximate on dd/mm/YYYY strings; we re-sort
        #    by the parsed arrival date and take the genuinely latest record.
        for commodity in candidates:
            try:
                response = self._get(
                    self.variety_resource_id,
                    {
                        "api-key": self.api_key,
                        "format": "json",
                        "limit": 25,
                        f"filters[State]": self.state,
                        "filters[District]": district,
                        "filters[Commodity]": commodity,
                        "sort[Arrival_Date]": "desc",
                    },
                )
                response.raise_for_status()
            except httpx.HTTPError as exc:
                logger.warning("variety dataset query failed for %s/%s: %s", district, commodity, exc)
                continue
            parsed = self._pick_latest(
                response.json(),
                crop=crop,
                district=district,
                source="agmarknet_variety",
            )
            if parsed is not None:
                return parsed

        # 3) Last resort: scan the current-daily snapshot for alias matches.
        scan = self._get(
            self.current_resource_id,
            {"api-key": self.api_key, "format": "json", "limit": 200, "filters[district]": district},
        )
        scan.raise_for_status()
        payload = scan.json()
        rows = payload.get("records") if isinstance(payload, dict) else None
        if not isinstance(rows, list):
            return None
        needles = {key, *(c.lower() for c in ALIASES.get(key, []))}
        matches = [
            row
            for row in rows
            if isinstance(row, dict)
            and (commodity := str(_row_get(row, "commodity") or "").lower())
            and any(n and (n in commodity or commodity in n) for n in needles)
        ]
        return self._normalize_best(matches, crop=crop, district=district, source="agmarknet_current")

    def _pick_latest(self, payload: object, *, crop: str, district: str, source: str) -> NormalizedMarketPrice | None:
        rows = payload.get("records") if isinstance(payload, dict) else None
        if not isinstance(rows, list) or not rows:
            return None
        valid = [row for row in rows if isinstance(row, dict)]
        if not valid:
            return None
        return self._normalize_best(valid, crop=crop, district=district, source=source)

    def _normalize_best(self, rows: list[dict], *, crop: str, district: str, source: str) -> NormalizedMarketPrice | None:
        best: tuple[datetime, NormalizedMarketPrice] | None = None
        for row in rows:
            price = self._decimal(_row_get(row, "modal_price"))
            if price is None or price <= 0:
                continue  # never fabricate: skip rows without a usable modal price
            arrival_date = self._date(_row_get(row, "arrival_date"))
            normalized = NormalizedMarketPrice(
                crop=crop,
                mandi=self._text(_row_get(row, "market")),
                district=self._text(_row_get(row, "district")) or district,
                price=price,
                arrival=self._decimal(_row_get(row, "arrival")),
                msp=None,
                source=source,
                price_date=arrival_date,
                min_price=self._decimal(_row_get(row, "min_price")),
                max_price=self._decimal(_row_get(row, "max_price")),
                variety=self._text(_row_get(row, "variety")),
                grade=self._text(_row_get(row, "grade")),
            )
            sort_key = arrival_date or datetime.min
            if best is None or sort_key > best[0]:
                best = (sort_key, normalized)
        return best[1] if best else None

    def _timeout(self) -> float:
        return max(settings.provider_http_timeout_seconds, 30.0)

    def _get(self, resource_id: str, params: dict[str, object]) -> httpx.Response:
        url = f"{DATA_GOV_IN_BASE}/{resource_id}"
        if self.client is not None:
            return self.client.get(url, params=params, headers=DATA_GOV_IN_HEADERS)
        # Use a shared client for connection pooling across requests
        if DataGovInMarketProvider._shared_client is None or DataGovInMarketProvider._shared_client.is_closed:
            DataGovInMarketProvider._shared_client = httpx.Client(timeout=self._timeout())
        return DataGovInMarketProvider._shared_client.get(url, params=params, headers=DATA_GOV_IN_HEADERS)

    @staticmethod
    def _decimal(value) -> Decimal | None:
        if value in (None, ""):
            return None
        try:
            return Decimal(str(value))
        except (InvalidOperation, ValueError, TypeError):
            return None

    @staticmethod
    def _text(value) -> str | None:
        return str(value).strip() if value not in (None, "") else None

    @staticmethod
    def _date(value) -> datetime | None:
        if not value:
            return None
        text_value = str(value).strip()
        for pattern in ("%d/%m/%Y", "%Y-%m-%d"):
            try:
                return datetime.strptime(text_value, pattern)
            except ValueError:
                pass
        # ISO datetime ("2026-08-24T10:00:00") — take the date part.
        try:
            return datetime.strptime(text_value[:10], "%Y-%m-%d")
        except ValueError:
            return None


def get_market_provider() -> MarketProvider:
    return DataGovInMarketProvider() if settings.market_provider.lower() in {"data_gov_in", "datagovin", "agmarknet"} else NoopMarketProvider()
