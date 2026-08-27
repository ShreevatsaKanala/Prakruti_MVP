from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation
import logging

from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.providers.market import (
    MarketProvider,
    NormalizedMarketPrice,
    crop_lookup_names,
    get_market_provider,
)
from app.providers.msp_reference import MSP_SEASON_LABEL, reference_msp_for_crop
from app.repositories.market import MarketRepository
from app.schemas.intelligence import MarketIntelligenceResponse, MarketOverviewResponse
from app.schemas.recommendation import MarketContext

logger = logging.getLogger(__name__)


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
        # Batch fetch all crops in a single DB query instead of 17 individual queries
        cached_map = self.repo.latest_for_crops(crops=crop_names, district=district)
        for crop in crop_names:
            cached = cached_map.get(crop)
            if cached is not None and self._fresh(cached.updated_at):
                records[crop] = self._record_snapshot(cached, stale=False)
            else:
                missing.append(crop)
                if cached is not None: stale_records[crop] = cached
        supplied: dict[str, NormalizedMarketPrice] = {}
        if missing and district:
            try:
                supplied = self._provider_prices_parallel(district=district, crops=missing)
            except Exception:
                logger.exception("market provider get_prices failed for %s", missing)
                supplied = {}
        for crop in missing:
            item = supplied.get(crop.lower())
            if item is not None:
                records[crop] = self._record_snapshot(self.repo.upsert(crop=item.crop, mandi=item.mandi, district=item.district,
                    price=item.price, arrival=item.arrival, msp=item.msp, source=item.source,
                    min_price=getattr(item, "min_price", None), max_price=getattr(item, "max_price", None),
                    variety=getattr(item, "variety", None), grade=getattr(item, "grade", None),
                    price_date=getattr(item, "price_date", None)), stale=False)
            elif crop in stale_records:
                records[crop] = self._record_snapshot(stale_records[crop], stale=True)
        if not records:
            return MarketContext(
                available=False,
                stale=False,
                risk="unavailable",
                summary=f"No mandi prices were reported for this location ({district or 'unknown district'}).",
                snapshot={"district": district, "records": {}},
            )
        scores = [self._support_score(value) for value in records.values()]
        stale = any(value.get("cache_status") == "stale" for value in records.values())
        prefix = "Using stale cached market data. " if stale else ""
        return MarketContext(available=True, stale=stale, risk=self._overall_risk(scores), summary=prefix + self._summary(records), snapshot={"district": district, "records": records})

    def _provider_prices_parallel(self, *, district: str, crops: list[str]) -> dict[str, NormalizedMarketPrice]:
        """Fetch crops concurrently so a full board refresh stays within the
        database connection's idle window (data.gov.in can be slow per crop)."""
        from concurrent.futures import ThreadPoolExecutor

        supplied: dict[str, NormalizedMarketPrice] = {}
        if not crops:
            return supplied

        def fetch(crop: str) -> tuple[str, list[NormalizedMarketPrice]]:
            return crop, self.provider.get_prices(district=district, crops=[crop])

        with ThreadPoolExecutor(max_workers=min(4, len(crops))) as pool:
            for crop, items in pool.map(fetch, crops):
                for item in items:
                    supplied[item.crop.lower()] = item
                    supplied.setdefault(crop.lower(), item)
        return supplied

    def get_intelligence(
        self,
        *,
        district: str | None,
        crop: str,
        refresh: bool = True,
        farm_latitude=None,
        farm_longitude=None,
    ) -> MarketIntelligenceResponse:
        normalized_crop = crop.strip().lower()
        if refresh:
            context = self.build_context(district=district, crop_names=[normalized_crop])
        else:
            cached = self.repo.latest_for_crop(crop=normalized_crop, district=district)
            other = False
            if cached is None:
                cached = self.repo.latest_for_crop(
                    crop=normalized_crop, district=None, allow_other_districts=True
                )
                other = cached is not None
            if cached is None:
                return self._unavailable_intelligence(crop=normalized_crop, district=district)
            stale = other or not self._fresh(cached.updated_at)
            snapshot = self._record_snapshot(cached, stale=stale)
            context = MarketContext(
                available=True,
                stale=stale,
                risk="mixed",
                summary="Last known mandi print.",
                snapshot={"district": district, "records": {normalized_crop: snapshot}},
            )
        if not context.available or not isinstance(context.snapshot, dict):
            if refresh:
                fallback = self.get_intelligence(district=district, crop=normalized_crop, refresh=False)
                if fallback.available:
                    return fallback
            return self._unavailable_intelligence(crop=normalized_crop, district=district)

        records_map = context.snapshot.get("records")
        record = None
        if isinstance(records_map, dict):
            for name in crop_lookup_names(normalized_crop):
                candidate = records_map.get(name)
                if isinstance(candidate, dict):
                    record = candidate
                    break
            if record is None:
                for value in records_map.values():
                    if isinstance(value, dict):
                        record = value
                        break
        if not isinstance(record, dict):
            return self._unavailable_intelligence(crop=normalized_crop, district=district)

        stale = context.stale
        source: str = "estimated" if stale else "live"
        current_price = self._decimal(record.get("price"))
        if current_price is None or current_price <= 0:
            return self._unavailable_intelligence(crop=normalized_crop, district=district)
        msp = self._decimal(record.get("msp"))
        msp_source = str(record.get("msp_source") or "unavailable")
        if msp is None:
            ref_msp, ref_source = reference_msp_for_crop(normalized_crop)
            msp = ref_msp
            msp_source = ref_source if ref_msp is not None else "unavailable"

        min_price = self._decimal(record.get("min_price"))
        max_price = self._decimal(record.get("max_price"))
        variety = record.get("variety") or None
        grade = record.get("grade") or None
        dataset_source = str(record.get("dataset_source") or record.get("source") or "")
        arrival_date = self._datetime(record.get("arrival_date"))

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
        change_percent = None
        if current_price is not None and previous_price is not None and previous_price > 0:
            change_percent = ((current_price - previous_price) / previous_price * Decimal("100")).quantize(Decimal("0.1"))
        hist_vals = history_7d or ([current_price] if current_price is not None else [])
        high_7d = max(hist_vals) if hist_vals else None
        low_7d = min(hist_vals) if hist_vals else None

        # DAILY data honesty: "latest" means the most recent Agmarknet arrival we
        # hold (today only if arrival_date confirms it), never real-time.
        arrival_today = arrival_date is not None and arrival_date.date() == datetime.now(timezone.utc).date()
        quote_status = "last_known" if stale or not arrival_today else "live"
        other_mandi = str(record.get("district") or "")
        if district and other_mandi and other_mandi.lower() != district.lower():
            quote_status = "last_known_other_mandi"
        variety_note = f" ({variety}, grade {grade})" if variety and grade else (f" ({variety})" if variety else "")
        reporting_note = {
            "live": f"Today's mandi print from Agmarknet{variety_note} — daily government data.",
            "last_known": (
                f"Latest available mandi print{variety_note}"
                + (f" (arrivals {arrival_date.strftime('%d/%m/%Y')})" if arrival_date else "")
                + " — no fresher arrival recorded."
            ),
            "last_known_other_mandi": f"Latest available print from {other_mandi} — your district has no recent arrival for this crop.",
        }.get(quote_status, "")

        return MarketIntelligenceResponse(
            available=True,
            source=source,
            stale=stale,
            crop=normalized_crop,
            district=district,
            mandi=str(record.get("mandi") or latest.mandi if latest else None) or None,
            current_price=current_price,
            min_price=min_price,
            max_price=max_price,
            variety=str(variety) if variety else None,
            grade=str(grade) if grade else None,
            arrival_date=arrival_date,
            dataset_source=dataset_source or None,
            previous_price=previous_price,
            msp=msp,
            msp_source=msp_source if msp_source in {"live", "estimated", "reference"} else "unavailable",
            msp_season=MSP_SEASON_LABEL if msp is not None else None,
            price_vs_msp=price_vs_msp,
            trend_7d=trend_7d,
            trend_30d=trend_30d,
            trend_indicator=trend_indicator,
            summary=context.summary,
            history_7d=history_7d,
            history_30d=history_30d,
            last_updated=latest.updated_at if latest is not None else None,
            quote_status=quote_status,
            change_percent=change_percent,
            high_7d=high_7d,
            low_7d=low_7d,
            last_sale_at=arrival_date or (latest.updated_at if latest is not None else None),
            reporting_note=reporting_note,
            distance_km=self._mandi_distance_km(
                mandi=str(record.get("mandi") or ""),
                district=district,
                farm_latitude=farm_latitude,
                farm_longitude=farm_longitude,
            ),
        )

    def _unavailable_intelligence(self, *, crop: str, district: str | None) -> MarketIntelligenceResponse:
        """Honest no-data response.

        PROVENANCE: when Agmarknet (data.gov.in) has no print for this crop/district
        and nothing is cached, we return available=False instead of fabricating a
        price. Callers must surface this as "live mandi data unavailable".
        """
        if settings.market_provider.lower() in {"mock", "noop", "off"}:
            note = "Live mandi prices are not configured for this deployment."
        else:
            note = (
                f"No live mandi print is currently available for {crop}"
                + (f" in {district}" if district else "")
                + ". Prices will appear once Agmarknet reports an arrival."
            )
        return MarketIntelligenceResponse(
            available=False,
            source="demo",
            stale=False,
            crop=crop,
            district=district,
            mandi=None,
            current_price=None,
            previous_price=None,
            msp=None,
            msp_source="unavailable",
            price_vs_msp="MSP unavailable",
            trend_7d="",
            trend_30d="",
            trend_indicator="flat",
            summary=note,
            history_7d=[],
            history_30d=[],
            last_updated=None,
            quote_status="no_report",
            change_percent=None,
            high_7d=None,
            low_7d=None,
            last_sale_at=None,
            reporting_note=note,
        )

    def get_overview(self, *, district: str | None, crops: list[str]) -> MarketOverviewResponse:
        try:
            return self._get_overview(district=district, crops=crops)
        except OperationalError:
            # A long refresh can outlive the database connection (serverless
            # Postgres closes idle sockets). Roll back and retry once: the
            # first pass's fresh rows are already cached, so the retry is fast.
            logger.warning("market overview hit a dropped DB connection — retrying once")
            self.db.rollback()
            return self._get_overview(district=district, crops=crops)

    def _get_overview(self, *, district: str | None, crops: list[str]) -> MarketOverviewResponse:
        context = self.build_context(district=district, crop_names=crops)
        # Build intelligence responses directly from the already-fetched context
        # instead of calling get_intelligence 14 times (which re-queries DB each time)
        quotes = []
        history_map = self.repo.history_for_crops(crops=crops, district=district, limit_per_crop=30) if district else {}
        for crop in crops:
            quote = self._intelligence_from_context(
                district=district,
                crop=crop,
                context=context,
                history_rows=history_map.get(crop, []),
            )
            quotes.append(quote)
        live_count = sum(1 for q in quotes if q.quote_status == "live" and q.available)
        last_known_count = sum(
            1 for q in quotes if q.available and q.quote_status in {"last_known", "last_known_other_mandi"}
        )
        no_report_count = sum(1 for q in quotes if not q.available)
        return MarketOverviewResponse(
            district=district,
            as_of=datetime.now(timezone.utc),
            live_count=live_count,
            last_known_count=last_known_count,
            no_report_count=no_report_count,
            quotes=quotes,
        )

    def _intelligence_from_context(
        self,
        *,
        district: str | None,
        crop: str,
        context: MarketContext,
        history_rows: list,
    ) -> MarketIntelligenceResponse:
        """Build MarketIntelligenceResponse from an already-fetched context,
        avoiding redundant DB queries."""
        normalized_crop = crop.strip().lower()
        if not context.available or not isinstance(context.snapshot, dict):
            return self._unavailable_intelligence(crop=normalized_crop, district=district)

        records_map = context.snapshot.get("records")
        record = None
        if isinstance(records_map, dict):
            for name in crop_lookup_names(normalized_crop):
                candidate = records_map.get(name)
                if isinstance(candidate, dict):
                    record = candidate
                    break
        if not isinstance(record, dict):
            return self._unavailable_intelligence(crop=normalized_crop, district=district)

        stale = context.stale
        source: str = "estimated" if stale else "live"
        current_price = self._decimal(record.get("price"))
        if current_price is None or current_price <= 0:
            return self._unavailable_intelligence(crop=normalized_crop, district=district)
        msp = self._decimal(record.get("msp"))
        msp_source = str(record.get("msp_source") or "unavailable")
        if msp is None:
            ref_msp, ref_source = reference_msp_for_crop(normalized_crop)
            msp = ref_msp
            msp_source = ref_source if ref_msp is not None else "unavailable"

        min_price = self._decimal(record.get("min_price"))
        max_price = self._decimal(record.get("max_price"))
        variety = record.get("variety") or None
        grade = record.get("grade") or None
        dataset_source = str(record.get("dataset_source") or record.get("source") or "")
        arrival_date = self._datetime(record.get("arrival_date"))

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
        change_percent = None
        if current_price is not None and previous_price is not None and previous_price > 0:
            change_percent = ((current_price - previous_price) / previous_price * Decimal("100")).quantize(Decimal("0.1"))
        hist_vals = history_7d or ([current_price] if current_price is not None else [])
        high_7d = max(hist_vals) if hist_vals else None
        low_7d = min(hist_vals) if hist_vals else None

        arrival_today = arrival_date is not None and arrival_date.date() == datetime.now(timezone.utc).date()
        quote_status = "last_known" if stale or not arrival_today else "live"
        other_mandi = str(record.get("district") or "")
        if district and other_mandi and other_mandi.lower() != district.lower():
            quote_status = "last_known_other_mandi"
        variety_note = f" ({variety}, grade {grade})" if variety and grade else (f" ({variety})" if variety else "")
        reporting_note = {
            "live": f"Today's mandi print from Agmarknet{variety_note} — daily government data.",
            "last_known": (
                f"Latest available mandi print{variety_note}"
                + (f" (arrivals {arrival_date.strftime('%d/%m/%Y')})" if arrival_date else "")
                + " — no fresher arrival recorded."
            ),
            "last_known_other_mandi": f"Latest available print from {other_mandi} — your district has no recent arrival for this crop.",
        }.get(quote_status, "")

        return MarketIntelligenceResponse(
            available=True,
            source=source,
            stale=stale,
            crop=normalized_crop,
            district=district,
            mandi=str(record.get("mandi") or latest.mandi if latest else None) or None,
            current_price=current_price,
            min_price=min_price,
            max_price=max_price,
            variety=str(variety) if variety else None,
            grade=str(grade) if grade else None,
            arrival_date=arrival_date,
            dataset_source=dataset_source or None,
            previous_price=previous_price,
            msp=msp,
            msp_source=msp_source if msp_source in {"live", "estimated", "reference"} else "unavailable",
            msp_season=MSP_SEASON_LABEL if msp is not None else None,
            price_vs_msp=price_vs_msp,
            trend_7d=trend_7d,
            trend_30d=trend_30d,
            trend_indicator=trend_indicator,
            summary=context.summary,
            history_7d=history_7d,
            history_30d=history_30d,
            last_updated=latest.updated_at if latest is not None else None,
            quote_status=quote_status,
            change_percent=change_percent,
            high_7d=high_7d,
            low_7d=low_7d,
            last_sale_at=arrival_date or (latest.updated_at if latest is not None else None),
            reporting_note=reporting_note,
            distance_km=self._mandi_distance_km(
                mandi=str(record.get("mandi") or ""),
                district=district,
                farm_latitude=None,
                farm_longitude=None,
            ),
        )

    def _mandi_distance_km(self, *, mandi: str, district: str | None, farm_latitude, farm_longitude):
        if farm_latitude is None or farm_longitude is None:
            return None
        try:
            farm_lat, farm_lon = float(farm_latitude), float(farm_longitude)
        except (TypeError, ValueError):
            return None
        query = ", ".join(part for part in (mandi, district, "Karnataka") if part)
        if not query.strip():
            return None
        from app.providers.geocoding import geocode_place
        from app.providers.locationiq import haversine_km

        try:
            places = geocode_place(query)
        except Exception:
            logger.exception("mandi geocode failed for %s", query)
            return None
        if not places:
            return None
        return Decimal(str(haversine_km(farm_lat, farm_lon, places[0].latitude, places[0].longitude)))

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
        suffix = f" (reference MSP · {MSP_SEASON_LABEL})" if msp_source in {"estimated", "reference"} else ""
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
        return {"crop": record.crop, "mandi": record.mandi, "district": record.district,
            "price": str(price) if price is not None else None,
            "min_price": str(record.min_price) if getattr(record, "min_price", None) is not None else None,
            "max_price": str(record.max_price) if getattr(record, "max_price", None) is not None else None,
            "variety": getattr(record, "variety", None),
            "grade": getattr(record, "grade", None),
            "arrival_date": record.price_date.isoformat() if getattr(record, "price_date", None) is not None else None,
            "dataset_source": record.source,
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

    @staticmethod
    def _datetime(value) -> datetime | None:
        if value in (None, ""):
            return None
        if isinstance(value, datetime):
            return value
        try:
            return datetime.fromisoformat(str(value))
        except ValueError:
            return None
