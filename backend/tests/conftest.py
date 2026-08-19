"""Shared pytest configuration — isolate tests from backend/.env provider keys."""

from __future__ import annotations

import pytest

from app.core.config import settings


@pytest.fixture(autouse=True)
def mock_provider_settings() -> None:
    """Force noop providers so tests never hit live OpenWeather / data.gov.in."""
    settings.weather_provider = "mock"
    settings.market_provider = "mock"
    settings.sarvam_api_key = None
    settings.groq_api_key = None
    settings.gemini_api_key = None
    settings.plantnet_api_key = None
    settings.maptiler_api_key = None
    settings.locationiq_api_key = None
    settings.openaq_api_key = None
    settings.copernicus_client_id = None
    settings.copernicus_client_secret = None
