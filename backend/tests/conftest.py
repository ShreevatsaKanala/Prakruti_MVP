"""Shared pytest configuration — isolate tests from backend/.env provider keys."""

from __future__ import annotations

import pytest

from app.core.config import settings


@pytest.fixture(autouse=True)
def mock_provider_settings() -> None:
    """Force noop providers so tests never hit live OpenWeather / data.gov.in."""
    settings.weather_provider = "mock"
    settings.market_provider = "mock"
