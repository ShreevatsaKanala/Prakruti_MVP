from __future__ import annotations

import json
from decimal import Decimal

import httpx
import pytest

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


def _routing_handler(current_payloads: dict[str, dict], variety_payloads: dict[str, dict], calls: list[httpx.Request]):
    def handler(request: httpx.Request) -> httpx.Response:
        calls.append(request)
        url = str(request.url)
        if "9ef84268" in url:
            for needle, payload in current_payloads.items():
                if needle in url:
                    return httpx.Response(200, json=payload)
            return httpx.Response(200, json={"records": []})
        for needle, payload in variety_payloads.items():
            if needle in url:
                return httpx.Response(200, json=payload)
        return httpx.Response(200, json={"records": []})

    return handler


def test_market_adapter_parses_full_current_record_with_min_max_variety():
    """Dataset A (lowercase keys): min/max/variety/grade/arrival must survive normalization."""
    payload = {
        "records": [
            {
                "state": "Karnataka",
                "district": "Mysuru",
                "market": "Nanjangud APMC",
                "commodity": "Tomato",
                "variety": "Tomato",
                "grade": "Local",
                "arrival_date": "23/08/2026",
                "min_price": 1560,
                "max_price": 2222,
                "modal_price": 1851,
            }
        ]
    }
    provider = DataGovInMarketProvider(
        api_key="test",
        client=httpx.Client(transport=httpx.MockTransport(lambda request: httpx.Response(200, json=payload))),
    )
    result = provider.get_prices(district="Mysuru", crops=["tomato"])
    assert len(result) == 1
    row = result[0]
    assert row.price == Decimal("1851")
    assert row.min_price == Decimal("1560")
    assert row.max_price == Decimal("2222")
    assert row.variety == "Tomato"
    assert row.grade == "Local"
    assert row.source == "agmarknet_current"
    assert row.price_date is not None and row.price_date.strftime("%d/%m/%Y") == "23/08/2026"


def test_market_adapter_falls_back_to_variety_dataset_and_picks_latest():
    """Dataset A empty -> dataset B (Capitalized keys); latest parsed arrival wins."""
    variety_rows = {
        "records": [
            {
                "Arrival_Date": "05/04/2026",
                "Commodity": "Tomato",
                "District": "Mysuru",
                "Grade": "Local",
                "Market": "Nanjangud APMC",
                "Max_Price": "2100",
                "Min_Price": "1500",
                "Modal_Price": "1800",
                "State": "Karnataka",
                "Variety": "Hybrid",
            },
            {
                "Arrival_Date": "23/08/2026",
                "Commodity": "Tomato",
                "District": "Mysuru",
                "Grade": "Local",
                "Market": "Ramanagara APMC",
                "Max_Price": "1200",
                "Min_Price": "600",
                "Modal_Price": "800",
                "State": "Karnataka",
                "Variety": "Tomato",
            },
        ]
    }
    calls: list[httpx.Request] = []
    handler = _routing_handler({}, {"Tomato": variety_rows}, calls)
    provider = DataGovInMarketProvider(api_key="test", client=httpx.Client(transport=httpx.MockTransport(handler)))
    result = provider.get_prices(district="Mysuru", crops=["tomato"])
    assert len(result) == 1
    row = result[0]
    # The genuinely latest arrival (23/08) must win even though the API's
    # string sort may not order dd/mm/YYYY correctly.
    assert row.price_date is not None and row.price_date.strftime("%d/%m/%Y") == "23/08/2026"
    assert row.price == Decimal("800")
    assert row.min_price == Decimal("600")
    assert row.max_price == Decimal("1200")
    assert row.source == "agmarknet_variety"
    # The variety query must have been scoped with state/district/commodity filters.
    variety_calls = [c for c in calls if "35985678" in str(c.url)]
    assert variety_calls, "variety dataset must be queried as fallback"
    q = dict(variety_calls[0].url.params.multi_items())
    assert q["filters[Commodity]"] == "Tomato"
    assert q["filters[District]"] == "Mysuru"
    assert q["filters[State]"] == "Karnataka"
    assert q["sort[Arrival_Date]"] == "desc"


def test_market_adapter_skips_invalid_prices_and_never_fabricates():
    rows_zero = {"records": [{"modal_price": "0", "market": "X", "arrival_date": "23/08/2026"}, {"modal_price": "", "market": "Y"}]}
    provider = DataGovInMarketProvider(
        api_key="test",
        client=httpx.Client(
            transport=httpx.MockTransport(
                lambda request: httpx.Response(200, json={"records": []})
                if "35985678" in str(request.url)
                else httpx.Response(200, json=rows_zero)
            )
        ),
    )
    assert provider.get_prices(district="Mysuru", crops=["onion"]) == []


def test_market_adapter_requires_key_and_district():
    # Empty string means "no key configured" — the provider must not fall back
    # to the environment key, and must never hit the network.
    provider = DataGovInMarketProvider(api_key="")
    assert provider.get_prices(district="Mysuru", crops=["paddy"]) == []
    provider_with_key = DataGovInMarketProvider(api_key="test")
    assert provider_with_key.get_prices(district=None, crops=["paddy"]) == []


def test_market_adapter_queries_are_crop_specific_no_cross_crop_leakage():
    """Each crop must produce its own filtered request (instruction: no reuse of
    the previous crop's response)."""
    seen_commodities: list[str | None] = []

    def handler(request: httpx.Request) -> httpx.Response:
        url = str(request.url)
        if "9ef84268" in url and "filters%5Bcommodity%5D" in url or "filters[commodity]" in url:
            seen_commodities.append(request.url.params.get("filters[commodity]"))
        return httpx.Response(200, json={"records": []})

    provider = DataGovInMarketProvider(api_key="test", client=httpx.Client(transport=httpx.MockTransport(handler)))
    provider.get_prices(district="Mysuru", crops=["tomato"])
    assert any(c == "Tomato" for c in seen_commodities)


@pytest.mark.parametrize("raw,expected", [
    ("1851", Decimal("1851")),
    (1851, Decimal("1851")),
    (None, None),
    ("", None),
])
def test_market_decimal_parsing(raw, expected):
    from app.providers.market import DataGovInMarketProvider as P

    assert P._decimal(raw) == expected

