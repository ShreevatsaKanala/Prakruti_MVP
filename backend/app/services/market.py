from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation

from sqlalchemy.orm import Session

from app.core.config import settings
from app.providers.market import MarketProvider, NormalizedMarketPrice, get_market_provider
from app.repositories.market import MarketRepository
from app.schemas.recommendation import MarketContext


@dataclass(frozen=True)
class MarketEvaluation:
    risk: str
    summary: str
    snapshot: dict[str, object] | None


class MarketService:
    def __init__(self, db: Session, *, provider: MarketProvider | None = None, cache_ttl_seconds: int | None = None) -> None:
        self.repo = MarketRepository(db)
        self.provider = provider or get_market_provider()
        self.cache_ttl_seconds = cache_ttl_seconds if cache_ttl_seconds is not None else settings.market_cache_ttl_seconds

    def build_context(self, *, district: str | None, crop_names: list[str]) -> MarketContext:
        records: dict[str, dict[str, object]] = {}; stale_records = {}; missing = []
        for crop in crop_names:
            cached = self.repo.latest_for_crop(crop=crop, district=district)
            if cached is not None and self._fresh(cached.updated_at):
                records[crop] = self._record_snapshot(cached, stale=False)
            else:
                missing.append(crop)
                if cached is not None: stale_records[crop] = cached
        supplied: dict[str, NormalizedMarketPrice] = {}
        if missing and district:
            try:
                supplied = {item.crop.lower(): item for item in self.provider.get_prices(district=district, crops=missing)}
            except Exception:
                supplied = {}
        for crop in missing:
            item = supplied.get(crop.lower())
            if item is not None:
                records[crop] = self._record_snapshot(self.repo.upsert(crop=item.crop, mandi=item.mandi, district=item.district,
                    price=item.price, arrival=item.arrival, msp=item.msp, source=item.source), stale=False)
            elif crop in stale_records:
                records[crop] = self._record_snapshot(stale_records[crop], stale=True)
        if not records:
            return MarketContext(available=False, stale=False, risk="unavailable", summary="Market data was unavailable for this farm location.", snapshot={"district": district, "records": {}})
        scores = [self._support_score(value) for value in records.values()]
        stale = any(value.get("cache_status") == "stale" for value in records.values())
        prefix = "Using stale cached market data. " if stale else ""
        return MarketContext(available=True, stale=stale, risk=self._overall_risk(scores), summary=prefix + self._summary(records), snapshot={"district": district, "records": records})

    def _fresh(self, updated_at: datetime) -> bool:
        if self.cache_ttl_seconds <= 0: return False
        if updated_at.tzinfo is None: updated_at = updated_at.replace(tzinfo=timezone.utc)
        return (datetime.now(timezone.utc) - updated_at).total_seconds() < self.cache_ttl_seconds

    def _record_snapshot(self, record, *, stale: bool) -> dict[str, object]:
        price, msp, arrival = self._decimal(record.price), self._decimal(record.msp), self._decimal(record.arrival)
        return {"crop": record.crop, "mandi": record.mandi, "district": record.district, "price": str(price) if price is not None else None,
            "arrival": str(arrival) if arrival is not None else None, "msp": str(msp) if msp is not None else None, "source": record.source,
            "price_band": self._price_band(price, msp), "cache_status": "stale" if stale else "fresh"}

    def _summary(self, records):
        strongest = max(records.items(), key=lambda value: self._band_rank(str(value[1].get("price_band"))))
        return f"Market context available for {len(records)} crop(s); strongest signal is {strongest[0]} ({strongest[1]['price_band']})."
    @staticmethod
    def _support_score(record): return {"strong": 3, "supportive": 2, "neutral": 1, "weak": -1}.get(str(record.get("price_band")), 0)
    @staticmethod
    def _overall_risk(scores):
        average = sum(scores) / len(scores)
        return "supportive" if average >= 2 else "mixed" if average >= 1 else "weak" if average <= 0 else "mixed"
    @staticmethod
    def _price_band(price, msp):
        if price is None or msp is None or msp <= 0: return "unavailable"
        spread = (price - msp) / msp
        return "strong" if spread >= Decimal(".20") else "supportive" if spread >= Decimal(".05") else "neutral" if spread >= 0 else "weak"
    @staticmethod
    def _band_rank(band): return {"strong": 4, "supportive": 3, "neutral": 2, "weak": 1}.get(band, 0)
    @staticmethod
    def _decimal(value):
        try: return Decimal(str(value)) if value is not None else None
        except (InvalidOperation, ValueError): return None
