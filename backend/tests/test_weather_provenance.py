"""Weather-intelligence provenance tests.

Guarantees that derived values (ET0, VPD, soil moisture) are exposed with an
honest per-field provenance and that no synthetic values leak through.
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from decimal import Decimal
from pathlib import Path

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.providers.weather import NormalizedForecastDay, NormalizedWeather
from app.services.weather import WeatherService


@pytest.fixture()
def db_session(tmp_path: Path):
    engine = create_engine(
        f"sqlite:///{tmp_path / 'weather-provenance.db'}",
        connect_args={"check_same_thread": False},
    )
    with engine.begin() as connection:
        connection.exec_driver_sql(
            """CREATE TABLE weather_cache (
                id TEXT PRIMARY KEY, created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
                district TEXT NOT NULL, taluk TEXT, forecast_date TEXT NOT NULL,
                temperature NUMERIC, rainfall NUMERIC, humidity NUMERIC, wind_speed NUMERIC,
                source TEXT, ttl INTEGER, extended_data TEXT)"""
        )
    session = sessionmaker(bind=engine, autoflush=False, autocommit=False)()
    try:
        yield session
    finally:
        session.close()
        engine.dispose()


class FullProvider:
    """Provider that supplies everything except soil moisture / feels-like."""

    def get_weather(self, **kwargs):
        return NormalizedWeather(
            district="Mysuru",
            taluk="Hunsur",
            forecast_date=datetime.now(timezone.utc),
            temperature=Decimal("30"),
            rainfall=Decimal("0.5"),
            humidity=Decimal("55"),
            wind_speed=Decimal("2.5"),
            source="stub",
            feels_like=None,
        )

    def get_forecast(self, **kwargs):
        base = datetime.now(timezone.utc)
        return [
            NormalizedForecastDay(
                forecast_date=base + timedelta(days=i),
                label=f"D{i}",
                temp_high=Decimal("31"),
                temp_low=Decimal("21"),
                rain_probability=Decimal("20") if i else Decimal("10"),
                rainfall_mm=Decimal("0"),
                condition="Clear",
            )
            for i in range(5)
        ]


def _service(db_session):
    return WeatherService(db_session, provider=FullProvider(), cache_ttl_seconds=3600)


def test_soil_moisture_is_marked_estimated_not_measured(db_session):
    intel = _service(db_session).get_intelligence(
        district="Mysuru", taluk="Hunsur", latitude=Decimal("12.3"), longitude=Decimal("76.6")
    )
    assert intel.available
    assert intel.soil_moisture is not None
    assert intel.soil_moisture_source == "estimated"


def test_et0_and_vpd_are_marked_calculated(db_session):
    intel = _service(db_session).get_intelligence(
        district="Mysuru", taluk="Hunsur", latitude=Decimal("12.3"), longitude=Decimal("76.6")
    )
    assert intel.et0_mm is not None
    assert intel.et0_source == "calculated"
    assert intel.vpd is not None
    assert intel.vpd_source == "calculated"


def test_missing_feels_like_stays_none(db_session):
    """No provider feels_like -> None. Never temperature+2."""
    intel = _service(db_session).get_intelligence(
        district="Mysuru", taluk="Hunsur", latitude=Decimal("12.3"), longitude=Decimal("76.6")
    )
    assert intel.temperature == Decimal("30")
    assert intel.feels_like is None


def test_spraying_window_derived_from_forecast_not_hardcoded(db_session):
    intel = _service(db_session).get_intelligence(
        district="Mysuru", taluk="Hunsur", latitude=Decimal("12.3"), longitude=Decimal("76.6")
    )
    assert intel.spraying_window is not None
    assert "Friday" not in (intel.spraying_window or "")
    # First forecast day has rain_probability 10 -> should be picked by label.
    assert "D0" in (intel.spraying_window or "")


def test_wet_forecast_suppresses_spraying_window(db_session):
    class WetProvider(FullProvider):
        def get_forecast(self, **kwargs):
            days = super().get_forecast(**kwargs)
            return [
                NormalizedForecastDay(
                    forecast_date=day.forecast_date,
                    label=day.label,
                    temp_high=day.temp_high,
                    temp_low=day.temp_low,
                    rain_probability=Decimal("80"),
                    rainfall_mm=day.rainfall_mm,
                    condition="Rain",
                )
                for day in days
            ]

    service = WeatherService(db_session, provider=WetProvider(), cache_ttl_seconds=3600)
    intel = service.get_intelligence(
        district="Mysuru", taluk="Hunsur", latitude=Decimal("12.3"), longitude=Decimal("76.6")
    )
    assert "Wet spell" in intel.trend
    assert intel.spraying_window is None


def test_unavailable_provider_returns_demo_source_without_values(db_session):
    class DeadProvider:
        def get_weather(self, **kwargs):
            raise RuntimeError("down")

        def get_forecast(self, **kwargs):
            return []

    service = WeatherService(db_session, provider=DeadProvider(), cache_ttl_seconds=0)
    intel = service.get_intelligence(
        district="Nowhere", taluk=None, latitude=None, longitude=None
    )
    assert not intel.available
    assert intel.source == "demo"
    assert intel.soil_moisture is None
