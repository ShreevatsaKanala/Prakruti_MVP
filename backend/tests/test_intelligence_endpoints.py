from __future__ import annotations

from datetime import datetime, timedelta, timezone
from decimal import Decimal
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.database import get_db
from app.main import app
from app.models import Base
from app.providers.market import NormalizedMarketPrice
from app.providers.weather import NormalizedForecastDay, NormalizedWeather
from tests.sqlite_helpers import create_farmer_profiles_table_sqlite


@pytest.fixture()
def db_session(tmp_path: Path):
    engine = create_engine(
        f"sqlite:///{tmp_path / 'intelligence-api.db'}",
        connect_args={"check_same_thread": False},
    )
    tables = [
        Base.metadata.tables["users"],
        Base.metadata.tables["otp_challenges"],
        Base.metadata.tables["auth_tokens"],
        Base.metadata.tables["farms"],
        Base.metadata.tables["weather_cache"],
        Base.metadata.tables["market_prices"],
    ]
    Base.metadata.create_all(bind=engine, tables=tables)
    with engine.begin() as connection:
        create_farmer_profiles_table_sqlite(connection)
    SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()
        engine.dispose()


@pytest.fixture()
def client(db_session):
    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    test_client = TestClient(app)
    try:
        yield test_client
    finally:
        app.dependency_overrides.clear()


def authenticate(client: TestClient, phone: str) -> dict[str, object]:
    otp_response = client.post("/api/v1/auth/request-otp", json={"phone": phone})
    otp = otp_response.json()["debug_otp"]
    verify = client.post("/api/v1/auth/verify-otp", json={"phone": phone, "otp": otp})
    return verify.json()


def auth_headers(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def create_farm(client: TestClient, headers: dict[str, str]) -> str:
    response = client.post(
        "/api/v1/farms",
        json={
            "farm_name": "Intel Farm",
            "district": "Mysuru",
            "taluk": "Hunsur",
            "village": "Yelwal",
            "area": "5.00",
            "unit": "acre",
            "soil_type": "black",
            "water_source": "borewell",
            "irrigation": "drip",
        },
        headers=headers,
    )
    assert response.status_code == 201
    return response.json()["id"]


class WeatherProviderStub:
    def get_weather(self, **kwargs):
        return NormalizedWeather(
            district="Mysuru",
            taluk="Hunsur",
            forecast_date=datetime.now(timezone.utc),
            temperature=Decimal("28"),
            rainfall=Decimal("1.2"),
            humidity=Decimal("65"),
            wind_speed=Decimal("3.1"),
            source="stub",
            feels_like=Decimal("30"),
        )

    def get_forecast(self, **kwargs):
        return [
            NormalizedForecastDay(
                forecast_date=datetime.now(timezone.utc),
                label="Mon",
                temp_high=Decimal("30"),
                temp_low=Decimal("22"),
                rain_probability=Decimal("20"),
                rainfall_mm=Decimal("0"),
                condition="Clouds",
            ),
            NormalizedForecastDay(
                forecast_date=datetime.now(timezone.utc) + timedelta(days=1),
                label="Tue",
                temp_high=Decimal("29"),
                temp_low=Decimal("21"),
                rain_probability=Decimal("75"),
                rainfall_mm=Decimal("4"),
                condition="Rain",
            ),
        ]


class MarketProviderStub:
    def get_prices(self, **kwargs):
        return [
            NormalizedMarketPrice(
                crop="paddy",
                mandi="Mysuru Mandi",
                district="Mysuru",
                price=Decimal("2600"),
                arrival=None,
                msp=None,
                source="stub",
            )
        ]


def test_weather_intelligence_endpoint_with_provider(client: TestClient, monkeypatch) -> None:
    from app.services.weather import WeatherService

    auth = authenticate(client, "9200000001")
    headers = auth_headers(str(auth["access_token"]))
    farm_id = create_farm(client, headers)

    class BoundWeatherService(WeatherService):
        def __init__(self, db, **kwargs):
            super().__init__(db, provider=WeatherProviderStub(), cache_ttl_seconds=3600)

    monkeypatch.setattr("app.api.v1.weather.router.WeatherService", BoundWeatherService)

    response = client.get(f"/api/v1/weather/intelligence?farm_id={farm_id}", headers=headers)
    assert response.status_code == 200
    body = response.json()
    assert body["available"] is True
    assert body["source"] in {"live", "estimated"}
    assert len(body["forecast"]) >= 1


def test_market_intelligence_endpoint_with_provider(client: TestClient, monkeypatch) -> None:
    from app.services.market import MarketService

    auth = authenticate(client, "9200000002")
    headers = auth_headers(str(auth["access_token"]))
    farm_id = create_farm(client, headers)

    class BoundMarketService(MarketService):
        def __init__(self, db, **kwargs):
            super().__init__(db, provider=MarketProviderStub(), cache_ttl_seconds=3600)

    monkeypatch.setattr("app.api.v1.market.router.MarketService", BoundMarketService)

    response = client.get(
        f"/api/v1/market/intelligence?crop=paddy&farm_id={farm_id}",
        headers=headers,
    )
    assert response.status_code == 200
    body = response.json()
    assert body["available"] is True
    assert body["crop"] == "paddy"
    assert body["current_price"] is not None


def test_weather_intelligence_requires_auth(client: TestClient) -> None:
    response = client.get("/api/v1/weather/intelligence")
    assert response.status_code == 401


def test_market_intelligence_isolated_between_users(client: TestClient, monkeypatch) -> None:
    from app.services.market import MarketService

    owner = authenticate(client, "9200000003")
    intruder = authenticate(client, "9200000004")
    owner_headers = auth_headers(str(owner["access_token"]))
    intruder_headers = auth_headers(str(intruder["access_token"]))
    farm_id = create_farm(client, owner_headers)

    class BoundMarketService(MarketService):
        def __init__(self, db, **kwargs):
            super().__init__(db, provider=MarketProviderStub(), cache_ttl_seconds=3600)

    monkeypatch.setattr("app.api.v1.market.router.MarketService", BoundMarketService)

    denied = client.get(
        f"/api/v1/market/intelligence?crop=paddy&farm_id={farm_id}",
        headers=intruder_headers,
    )
    assert denied.status_code == 404


def test_weather_provider_failure_returns_unavailable(client: TestClient, monkeypatch) -> None:
    from app.services.weather import WeatherService

    auth = authenticate(client, "9200000005")
    headers = auth_headers(str(auth["access_token"]))
    farm_id = create_farm(client, headers)

    class FailProvider:
        def get_weather(self, **kwargs):
            raise RuntimeError("down")

        def get_forecast(self, **kwargs):
            return []

    class BoundWeatherService(WeatherService):
        def __init__(self, db, **kwargs):
            super().__init__(db, provider=FailProvider(), cache_ttl_seconds=0)

    monkeypatch.setattr("app.api.v1.weather.router.WeatherService", BoundWeatherService)

    response = client.get(f"/api/v1/weather/intelligence?farm_id={farm_id}", headers=headers)
    assert response.status_code == 200
    body = response.json()
    assert body["available"] is False
    assert body["source"] == "demo"
