from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal

from sqlalchemy.orm import Session

from app.repositories.market import MarketRepository
from app.schemas.recommendation import MarketContext


@dataclass(frozen=True)
class MarketEvaluation:
    risk: str
    summary: str
    snapshot: dict[str, object] | None


class MarketService:
    def __init__(self, db: Session) -> None:
        self.repo = MarketRepository(db)

    def build_context(self, *, district: str | None, crop_names: list[str]) -> MarketContext:
        records: dict[str, dict[str, object]] = {}
        support_scores: list[int] = []

        for crop_name in crop_names:
            record = self.repo.latest_for_crop(crop=crop_name, district=district)
            if record is None:
                continue
            entry = self._record_snapshot(record)
            records[crop_name] = entry
            support_scores.append(self._support_score(entry))

        if not records:
            return MarketContext(
                available=False,
                risk="unavailable",
                summary="Market data was unavailable for this farm location.",
                snapshot={"district": district, "records": {}},
            )

        risk = self._overall_risk(support_scores)
        summary = self._summary(records)
        return MarketContext(
            available=True,
            risk=risk,
            summary=summary,
            snapshot={"district": district, "records": records},
        )

    def _record_snapshot(self, record) -> dict[str, object]:
        price = self._decimal(record.price)
        msp = self._decimal(record.msp)
        arrival = self._decimal(record.arrival)
        band = self._price_band(price=price, msp=msp)
        return {
            "crop": record.crop,
            "mandi": record.mandi,
            "district": record.district,
            "price": str(price) if price is not None else None,
            "arrival": str(arrival) if arrival is not None else None,
            "msp": str(msp) if msp is not None else None,
            "source": record.source,
            "price_band": band,
        }

    def _summary(self, records: dict[str, dict[str, object]]) -> str:
        strongest_crop = None
        strongest_band = None
        for crop_name, record in records.items():
            band = str(record.get("price_band") or "")
            if strongest_band is None or self._band_rank(band) > self._band_rank(strongest_band):
                strongest_crop = crop_name
                strongest_band = band
        if strongest_crop is None:
            return "Market data available but limited"
        return f"Market context available for {len(records)} crop(s); strongest signal is {strongest_crop} ({strongest_band})."

    def _support_score(self, record: dict[str, object]) -> int:
        band = str(record.get("price_band") or "")
        return {
            "strong": 3,
            "supportive": 2,
            "neutral": 1,
            "weak": -1,
            "unavailable": 0,
        }.get(band, 0)

    def _overall_risk(self, support_scores: list[int]) -> str:
        if not support_scores:
            return "unavailable"
        average = sum(support_scores) / len(support_scores)
        if average >= 2:
            return "supportive"
        if average >= 1:
            return "mixed"
        if average <= 0:
            return "weak"
        return "mixed"

    def _price_band(self, *, price: Decimal | None, msp: Decimal | None) -> str:
        if price is None or msp is None or msp <= 0:
            return "unavailable"
        spread = (price - msp) / msp
        if spread >= Decimal("0.20"):
            return "strong"
        if spread >= Decimal("0.05"):
            return "supportive"
        if spread >= Decimal("0.00"):
            return "neutral"
        return "weak"

    def _band_rank(self, band: str) -> int:
        return {"strong": 4, "supportive": 3, "neutral": 2, "weak": 1, "unavailable": 0}.get(band, 0)

    def _decimal(self, value: object) -> Decimal | None:
        if value is None:
            return None
        return Decimal(str(value))