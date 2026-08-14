from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation

from sqlalchemy.orm import Session

from app.core.config import settings
from app.providers.market import MarketProvider, NormalizedMarketPrice, get_market_provider
from app.providers.msp_reference import reference_msp_for_crop
from app.repositories.market import MarketRepository
from app.schemas.intelligence import MarketIntelligenceResponse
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

    def get_intelligence(self, *, district: str | None, crop: str) -> MarketIntelligenceResponse:
        normalized_crop = crop.strip().lower()
        context = self.build_context(district=district, crop_names=[normalized_crop])
        if not context.available or not isinstance(context.snapshot, dict):
            return MarketIntelligenceResponse(
                available=False,
                source="demo",
                crop=normalized_crop,
                district=district,
                summary=context.summary if context else "Market data unavailable.",
            )

        records_map = context.snapshot.get("records")
        record = records_map.get(normalized_crop) if isinstance(records_map, dict) else None
        if not isinstance(record, dict):
            return MarketIntelligenceResponse(
                available=False,
                source="demo",
                crop=normalized_crop,
                district=district,
                summary="Market data unavailable for this crop.",
            )

        stale = context.stale
        source: str = "estimated" if stale else "live"
        current_price = self._decimal(record.get("price"))
        msp = self._decimal(record.get("msp"))
        msp_source = str(record.get("msp_source") or "unavailable")
        if msp is None:
            ref_msp, ref_source = reference_msp_for_crop(normalized_crop)
            msp = ref_msp
            msp_source = ref_source if ref_msp is not None else "unavailable"

        history_rows = self.repo.history_for_crop(crop=normalized_crop, district=district, limit=30)
        history_prices = [row.price for row in history_rows if row.price is not None]
        history_7d = [Decimal(str(p)) for p in history_prices[:7]]
        history_30d = [Decimal(str(p)) for p in history_prices[:30]]
        if len(history_7d) < 2 and current_price is not None:
            history_7d = [current_price]
        if len(history_30d) < 2 and current_price is not None:
            history_30d = [current_price]

        previous_price = history_7d[1] if len(history_7d) > 1 else current_price
        trend_indicator = self._trend_indicator(current_price, previous_price)
        trend_7d = self._trend_label(trend_indicator)
        trend_30d = self._long_trend_label(history_30d)

        price_vs_msp = self._price_vs_msp_label(current_price, msp, msp_source)

        latest = history_rows[0] if history_rows else None

        return MarketIntelligenceResponse(
            available=True,
            source=source,
            stale=stale,
            crop=normalized_crop,
            district=district,
            mandi=str(record.get("mandi") or latest.mandi if latest else "Nearest mandi"),
            current_price=current_price,
            previous_price=previous_price,
            msp=msp,
            msp_source=msp_source if msp_source in {"live", "estimated"} else "estimated",
            price_vs_msp=price_vs_msp,
            trend_7d=trend_7d,
            trend_30d=trend_30d,
            trend_indicator=trend_indicator,
            summary=context.summary,
            history_7d=history_7d,
            history_30d=history_30d,
            last_updated=latest.updated_at if latest is not None else None,
        )

    def _trend_indicator(self, current: Decimal | None, previous: Decimal | None) -> str:
        if current is None or previous is None or previous <= 0:
            return "flat"
        if current > previous * Decimal("1.02"):
            return "up"
        if current < previous * Decimal("0.98"):
            return "down"
        return "flat"

    def _trend_label(self, indicator: str) -> str:
        return {"up": "Rising", "down": "Falling", "flat": "Stable"}.get(indicator, "Stable")

    def _long_trend_label(self, history: list[Decimal]) -> str:
        if len(history) < 2:
            return "Limited history"
        oldest = history[-1]
        newest = history[0]
        if oldest <= 0:
            return "Limited history"
        change = (newest - oldest) / oldest
        if change >= Decimal("0.05"):
            return "Up over 30 days"
        if change <= Decimal("-0.05"):
            return "Down over 30 days"
        return "Stable over 30 days"

    def _price_vs_msp_label(self, price: Decimal | None, msp: Decimal | None, msp_source: str) -> str:
        if price is None or msp is None or msp <= 0:
            return "MSP unavailable"
        spread = (price - msp) / msp * Decimal("100")
        suffix = " (reference MSP)" if msp_source == "estimated" else ""
        return f"{spread.quantize(Decimal('0.1'))}% vs MSP{suffix}"

    def _fresh(self, updated_at: datetime) -> bool:
        if self.cache_ttl_seconds <= 0: return False
        if updated_at.tzinfo is None: updated_at = updated_at.replace(tzinfo=timezone.utc)
        return (datetime.now(timezone.utc) - updated_at).total_seconds() < self.cache_ttl_seconds

    def _record_snapshot(self, record, *, stale: bool) -> dict[str, object]:
        price, msp, arrival = self._decimal(record.price), self._decimal(record.msp), self._decimal(record.arrival)
        msp_source = "live"
        if msp is None:
            ref_msp, ref_source = reference_msp_for_crop(record.crop)
            if ref_msp is not None:
                msp = ref_msp
                msp_source = ref_source
        return {"crop": record.crop, "mandi": record.mandi, "district": record.district, "price": str(price) if price is not None else None,
            "arrival": str(arrival) if arrival is not None else None, "msp": str(msp) if msp is not None else None,
            "msp_source": msp_source, "source": record.source,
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
