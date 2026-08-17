from __future__ import annotations

import logging
from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal, InvalidOperation
from typing import Protocol

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)
RESOURCE_URL = "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070"
DATA_GOV_IN_HEADERS = {"User-Agent": "curl/8.0"}
ALIASES = {"paddy": ["Paddy", "Rice"], "maize": ["Maize"], "cotton": ["Cotton"], "groundnut": ["Groundnut"], "millet": ["Jowar", "Bajra", "Ragi"], "pulses": ["Arhar (Tur/Red Gram)", "Moong(Green Gram)", "Urad"], "vegetables": ["Tomato", "Potato", "Onion"]}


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


class MarketProvider(Protocol):
    def get_prices(self, *, district: str | None, crops: list[str]) -> list[NormalizedMarketPrice]: ...


class NoopMarketProvider:
    def get_prices(self, *, district: str | None, crops: list[str]) -> list[NormalizedMarketPrice]:
        return []


class DataGovInMarketProvider:
    """data.gov.in Agmarknet adapter. The source does not provide MSP; it remains unset."""
    def __init__(self, *, api_key: str | None = None, client: httpx.Client | None = None) -> None:
        self.api_key = api_key if api_key is not None else settings.data_gov_in_api_key
        self.client = client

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
        for commodity in ALIASES.get(crop.lower(), [crop]):
            response = self._get({"api-key": self.api_key, "format": "json", "limit": 1, "filters[district]": district, "filters[commodity]": commodity})
            response.raise_for_status()
            payload = response.json()
            rows = payload.get("records") if isinstance(payload, dict) else None
            if not isinstance(rows, list) or not rows or not isinstance(rows[0], dict):
                continue
            row = rows[0]
            price = self._decimal(row.get("modal_price"))
            if price is None:
                continue
            return NormalizedMarketPrice(crop=crop, mandi=self._text(row.get("market")), district=self._text(row.get("district")) or district,
                price=price, arrival=None, msp=None, source="data_gov_in", price_date=self._date(row.get("arrival_date")))
        return None

    def _get(self, params: dict[str, object]) -> httpx.Response:
        if self.client is not None:
            return self.client.get(RESOURCE_URL, params=params, headers=DATA_GOV_IN_HEADERS)
        with httpx.Client(timeout=settings.provider_http_timeout_seconds) as client:
            return client.get(RESOURCE_URL, params=params, headers=DATA_GOV_IN_HEADERS)

    @staticmethod
    def _decimal(value) -> Decimal | None:
        return Decimal(str(value)) if value not in (None, "") else None
    @staticmethod
    def _text(value) -> str | None:
        return str(value).strip() if value not in (None, "") else None
    @staticmethod
    def _date(value) -> datetime | None:
        if not value:
            return None
        for pattern in ("%d/%m/%Y", "%Y-%m-%d"):
            try:
                return datetime.strptime(str(value), pattern)
            except ValueError:
                pass
        return None


def get_market_provider() -> MarketProvider:
    return DataGovInMarketProvider() if settings.market_provider.lower() in {"data_gov_in", "datagovin", "agmarknet"} else NoopMarketProvider()
