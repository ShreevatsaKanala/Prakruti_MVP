from __future__ import annotations

from decimal import Decimal

import httpx

from app.providers.market import DataGovInMarketProvider
from app.providers.weather import OpenWeatherProvider


def test_openweather_adapter_normalizes_without_network():
    def handler(request):
        return httpx.Response(200, json={"dt": 1700000000, "main": {"temp": 29.4, "humidity": 67}, "rain": {"1h": 1.5}, "wind": {"speed": 3.2}})
    provider = OpenWeatherProvider(api_key="test", client=httpx.Client(transport=httpx.MockTransport(handler)))
    result = provider.get_weather(district="Mysuru", taluk=None, latitude="12.3", longitude="76.5")
    assert result is not None and result.temperature == Decimal("29.4") and result.rainfall == Decimal("1.5")


def test_openweather_adapter_handles_malformed_response_without_network():
    provider = OpenWeatherProvider(api_key="test", client=httpx.Client(transport=httpx.MockTransport(lambda request: httpx.Response(200, json={"bad": "payload"}))))
    assert provider.get_weather(district="Mysuru", taluk=None, latitude="12.3", longitude="76.5") is None


def test_market_adapter_normalizes_without_network():
    payload = {"records": [{"modal_price": "2500", "market": "Mysuru Mandi", "district": "Mysuru", "arrival_date": "13/08/2026"}]}
    provider = DataGovInMarketProvider(api_key="test", client=httpx.Client(transport=httpx.MockTransport(lambda request: httpx.Response(200, json=payload))))
    result = provider.get_prices(district="Mysuru", crops=["paddy"])
    assert len(result) == 1 and result[0].price == Decimal("2500") and result[0].msp is None


def test_market_adapter_matches_ragi_alias_without_network():
    payload = {"records": [{"modal_price": "3000", "market": "Mysuru Mandi", "district": "Mysuru", "commodity": "Ragi(Finger Millet)", "arrival_date": "17/08/2026"}]}
    provider = DataGovInMarketProvider(api_key="test", client=httpx.Client(transport=httpx.MockTransport(lambda request: httpx.Response(200, json=payload))))
    result = provider.get_prices(district="Mysuru", crops=["ragi"])
    assert len(result) == 1 and result[0].price == Decimal("3000")


def test_market_adapter_handles_malformed_response_without_network():
    provider = DataGovInMarketProvider(api_key="test", client=httpx.Client(transport=httpx.MockTransport(lambda request: httpx.Response(200, json={"records": ["bad"]}))))
    assert provider.get_prices(district="Mysuru", crops=["paddy"]) == []

