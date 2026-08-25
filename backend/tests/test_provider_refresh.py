from __future__ import annotations

from datetime import datetime, timedelta, timezone
from decimal import Decimal
from pathlib import Path

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models.entities import MarketPrice, WeatherCache
from app.providers.market import NormalizedMarketPrice
from app.providers.weather import NormalizedWeather
from app.services.market import MarketService
from app.services.weather import WeatherService


@pytest.fixture()
def db_session(tmp_path: Path):
    engine = create_engine(f"sqlite:///{tmp_path / 'provider-refresh.db'}", connect_args={"check_same_thread": False})
    with engine.begin() as connection:
        connection.exec_driver_sql("""CREATE TABLE weather_cache (
            id TEXT PRIMARY KEY, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, district TEXT NOT NULL,
            taluk TEXT, forecast_date TEXT NOT NULL, temperature NUMERIC, rainfall NUMERIC, humidity NUMERIC,
            wind_speed NUMERIC, source TEXT, ttl INTEGER, extended_data TEXT)""")
        connection.exec_driver_sql("""CREATE TABLE market_prices (
            id TEXT PRIMARY KEY, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, crop TEXT NOT NULL,
            mandi TEXT, district TEXT, price NUMERIC, min_price NUMERIC, max_price NUMERIC, arrival NUMERIC, msp NUMERIC, variety TEXT, grade TEXT, price_date TEXT, source TEXT)""")
    session = sessionmaker(bind=engine, autoflush=False, autocommit=False)()
    try:
        yield session
    finally:
        session.close()
        engine.dispose()


class WeatherStub:
    def __init__(self, result=None, raises=False, forecast=None):
        self.result, self.raises, self.forecast, self.calls = result, raises, forecast or [], 0

    def get_weather(self, **kwargs):
        self.calls += 1
        if self.raises:
            raise RuntimeError("provider unavailable")
        return self.result

    def get_forecast(self, **kwargs):
        return self.forecast


class MarketStub:
    def __init__(self, result=None, raises=False): self.result, self.raises, self.calls = result or [], raises, 0
    def get_prices(self, **kwargs):
        self.calls += 1
        if self.raises: raise RuntimeError("provider unavailable")
        return self.result


def weather_record(db_session, *, updated_at, district="Mysuru"):
    record = WeatherCache(district=district, taluk="Hunsur", forecast_date=datetime.now(timezone.utc), temperature=Decimal("28"), rainfall=Decimal("4"), humidity=Decimal("60"), wind_speed=Decimal("3"), source="fixture", ttl=3600, updated_at=updated_at)
    db_session.add(record); db_session.commit(); return record


def market_record(db_session, *, updated_at, crop="paddy", district="Mysuru", msp=Decimal("2300")):
    record = MarketPrice(crop=crop, district=district, mandi="Mandi", price=Decimal("2500"), arrival=Decimal("10"), msp=msp, source="fixture", updated_at=updated_at)
    db_session.add(record); db_session.commit(); return record


def test_weather_fresh_cache_avoids_provider(db_session):
    weather_record(db_session, updated_at=datetime.now(timezone.utc))
    provider = WeatherStub()
    context = WeatherService(db_session, provider=provider, cache_ttl_seconds=3600).build_context(district="Mysuru", taluk="Hunsur", latitude=None, longitude=None)
    assert context.available and not context.stale and provider.calls == 0


def test_weather_stale_refreshes_and_caches(db_session):
    weather_record(db_session, updated_at=datetime.now(timezone.utc) - timedelta(hours=2))
    provider = WeatherStub(NormalizedWeather("Mysuru", "Hunsur", datetime.now(timezone.utc), Decimal("30"), Decimal("2"), Decimal("70"), Decimal("4"), "stub"))
    context = WeatherService(db_session, provider=provider, cache_ttl_seconds=60).build_context(district="Mysuru", taluk="Hunsur", latitude=None, longitude=None)
    assert context.available and not context.stale and provider.calls == 1
    assert context.snapshot["source"] == "stub"


def test_weather_missing_refreshes_and_failure_degrades(db_session):
    success = WeatherStub(NormalizedWeather("Mysuru", None, datetime.now(timezone.utc), Decimal("30"), Decimal("2"), Decimal("70"), None, "stub"))
    assert WeatherService(db_session, provider=success).build_context(district="Mysuru", taluk=None, latitude=None, longitude=None).available
    failed = WeatherStub(raises=True)
    unavailable = WeatherService(db_session, provider=failed, cache_ttl_seconds=0).build_context(district="Belagavi", taluk=None, latitude=None, longitude=None)
    assert not unavailable.available and failed.calls == 1


def test_weather_stale_failure_is_returned_safely(db_session):
    weather_record(db_session, updated_at=datetime.now(timezone.utc) - timedelta(hours=2))
    context = WeatherService(db_session, provider=WeatherStub(raises=True), cache_ttl_seconds=60).build_context(district="Mysuru", taluk="Hunsur", latitude=None, longitude=None)
    assert context.available and context.stale and context.snapshot["cache_status"] == "stale"


def test_market_fresh_cache_avoids_provider(db_session):
    market_record(db_session, updated_at=datetime.now(timezone.utc))
    provider = MarketStub()
    context = MarketService(db_session, provider=provider, cache_ttl_seconds=3600).build_context(district="Mysuru", crop_names=["paddy"])
    assert context.available and not context.stale and provider.calls == 0


def test_market_stale_refreshes_and_caches(db_session):
    market_record(db_session, updated_at=datetime.now(timezone.utc) - timedelta(days=2))
    provider = MarketStub([NormalizedMarketPrice("paddy", "Live Mandi", "Mysuru", Decimal("3000"), Decimal("12"), Decimal("2300"), "stub")])
    context = MarketService(db_session, provider=provider, cache_ttl_seconds=60).build_context(district="Mysuru", crop_names=["paddy"])
    assert context.available and not context.stale and provider.calls == 1
    assert context.snapshot["records"]["paddy"]["source"] == "stub"


def test_market_missing_and_failure_degrade_safely(db_session):
    provider = MarketStub([NormalizedMarketPrice("paddy", "Live Mandi", "Mysuru", Decimal("3000"), None, None, "stub")])
    assert MarketService(db_session, provider=provider).build_context(district="Mysuru", crop_names=["paddy"]).available
    failure = MarketStub(raises=True)
    unavailable = MarketService(db_session, provider=failure).build_context(district="Belagavi", crop_names=["maize"])
    assert not unavailable.available and failure.calls == 1


def test_market_stale_failure_is_returned_safely(db_session):
    market_record(db_session, updated_at=datetime.now(timezone.utc) - timedelta(days=2))
    context = MarketService(db_session, provider=MarketStub(raises=True), cache_ttl_seconds=60).build_context(district="Mysuru", crop_names=["paddy"])
    assert context.available and context.stale and context.snapshot["records"]["paddy"]["cache_status"] == "stale"


def test_market_ragi_intelligence_uses_millet_cache(db_session):
    market_record(db_session, updated_at=datetime.now(timezone.utc), crop="millet")
    provider = MarketStub()
    intel = MarketService(db_session, provider=provider, cache_ttl_seconds=3600).get_intelligence(
        district="Mysuru", crop="ragi"
    )
    assert intel.available
    assert intel.current_price == Decimal("2500")
    assert provider.calls == 0


def test_market_overview_returns_last_known_for_watchlist(db_session):
    market_record(db_session, updated_at=datetime.now(timezone.utc), crop="millet")
    market_record(db_session, updated_at=datetime.now(timezone.utc), crop="vegetables")
    provider = MarketStub()
    overview = MarketService(db_session, provider=provider, cache_ttl_seconds=3600).get_overview(
        district="Mysuru", crops=["ragi", "tomato", "cotton"]
    )
    by_crop = {q.crop: q for q in overview.quotes}
    assert by_crop["ragi"].available and by_crop["ragi"].current_price == Decimal("2500")
    assert by_crop["tomato"].available and by_crop["tomato"].current_price == Decimal("2500")
    # Cotton has no cached print and the stub provider returns nothing:
    # it must be reported as unavailable rather than fabricated.
    assert not by_crop["cotton"].available
    assert by_crop["cotton"].quote_status == "no_report"
    assert by_crop["cotton"].current_price is None
    assert overview.live_count + overview.last_known_count == 2
    assert overview.no_report_count == 1
    assert provider.calls == 1


def test_market_intelligence_without_any_data_is_honestly_unavailable(db_session):
    """No cache, no provider data -> available=False, never a synthetic price."""
    provider = MarketStub()
    intel = MarketService(db_session, provider=provider, cache_ttl_seconds=3600).get_intelligence(
        district="Mysuru", crop="cotton"
    )
    assert not intel.available
    assert intel.current_price is None
    assert intel.quote_status == "no_report"
    assert intel.history_7d == []
    assert intel.mandi is None
    assert "not configured" in (intel.reporting_note or "") or "No live mandi print" in (intel.reporting_note or "")


def test_market_msp_is_labelled_reference_with_season(db_session):
    market_record(db_session, updated_at=datetime.now(timezone.utc), crop="paddy")
    service = MarketService(db_session, provider=MarketStub(), cache_ttl_seconds=3600)
    intel = service.get_intelligence(district="Mysuru", crop="paddy")
    assert intel.available
    assert intel.msp_source == "live"  # fixture record carries msp=2300 directly
    from app.providers.msp_reference import MSP_SEASON_LABEL
    assert intel.msp_season == MSP_SEASON_LABEL

    market_record(db_session, updated_at=datetime.now(timezone.utc), crop="ragi", msp=None)
    ragi_intel = service.get_intelligence(district="Mysuru", crop="ragi")
    assert ragi_intel.available
    assert ragi_intel.msp_source == "reference"
    assert ragi_intel.msp == Decimal("4886")
    assert "(reference MSP" in ragi_intel.price_vs_msp
