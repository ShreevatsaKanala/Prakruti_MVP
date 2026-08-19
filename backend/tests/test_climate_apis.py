from __future__ import annotations

from datetime import date
from decimal import Decimal
from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.database import get_db
from app.main import app
from app.models import Base
from app.providers.geocoding import GeoPlace, geocode_place
from app.providers.india_post import lookup_pincode
from app.providers.nasa_power import NasaPowerProvider
from app.providers.openmeteo import OpenMeteoWeatherProvider
from tests.sqlite_helpers import create_farmer_profiles_table_sqlite


def test_openmeteo_current_and_forecast_without_network():
    def handler(request: httpx.Request) -> httpx.Response:
        url = str(request.url)
        if "forecast" in url and "current=" in url:
            return httpx.Response(
                200,
                json={
                    "current": {
                        "time": "2026-08-18T12:00",
                        "temperature_2m": 29.4,
                        "relative_humidity_2m": 67,
                        "precipitation": 1.5,
                        "wind_speed_10m": 3.2,
                        "et0_fao_evapotranspiration": 4.1,
                        "vapour_pressure_deficit": 1.2,
                    },
                    "hourly": {"soil_moisture_0_to_7cm": [0.27]},
                },
            )
        return httpx.Response(
            200,
            json={
                "daily": {
                    "time": ["2026-08-18", "2026-08-19"],
                    "temperature_2m_max": [31, 30],
                    "temperature_2m_min": [22, 21],
                    "precipitation_sum": [0.2, 8.0],
                    "precipitation_probability_max": [10, 80],
                    "weather_code": [1, 61],
                    "et0_fao_evapotranspiration": [4.0, 3.2],
                }
            },
        )

    provider = OpenMeteoWeatherProvider(client=httpx.Client(transport=httpx.MockTransport(handler)))
    current = provider.get_weather(district="Mysuru", taluk=None, latitude="12.3", longitude="76.6")
    assert current is not None
    assert current.temperature == Decimal("29.4")
    assert current.et0 == Decimal("4.1")
    assert current.soil_moisture == Decimal("0.27")
    forecast = provider.get_forecast(district="Mysuru", taluk=None, latitude="12.3", longitude="76.6", days=16)
    assert len(forecast) == 2
    assert forecast[1].condition == "Rain"


def test_openmeteo_ensemble_confidence_without_network():
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(
            200,
            json={
                "daily": {
                    "time": ["2026-08-18", "2026-08-19"],
                    "precipitation_sum_member01": [0.0, 4.0],
                    "precipitation_sum_member02": [0.1, 0.0],
                    "precipitation_sum_member03": [0.0, 2.5],
                    "precipitation_sum_member04": [0.0, 6.0],
                }
            },
        )

    provider = OpenMeteoWeatherProvider(client=httpx.Client(transport=httpx.MockTransport(handler)))
    result = provider.get_ensemble(latitude=12.3, longitude=76.6)
    assert result["available"] is True
    assert result["member_count"] == 4
    assert result["rainfall_confidence"] == 75.0


def test_openmeteo_historical_without_network():
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(
            200,
            json={
                "daily": {
                    "time": ["2026-07-01", "2026-07-02"],
                    "precipitation_sum": [2.0, 3.0],
                    "temperature_2m_max": [30, 32],
                    "temperature_2m_min": [20, 21],
                    "et0_fao_evapotranspiration": [4.0, 4.2],
                }
            },
        )

    provider = OpenMeteoWeatherProvider(client=httpx.Client(transport=httpx.MockTransport(handler)))
    result = provider.get_historical(latitude=12.3, longitude=76.6, start=date(2026, 7, 1), end=date(2026, 7, 2))
    assert result["available"] is True
    assert result["rainfall_total_mm"] == 5.0


def test_nasa_power_without_network():
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(
            200,
            json={
                "properties": {
                    "parameter": {
                        "PRECTOTCORR": {"20260701": 2.0, "20260702": 3.0},
                        "T2M_MAX": {"20260701": 31.0, "20260702": 33.0},
                        "ALLSKY_SFC_SW_DWN": {"20260701": 5.0, "20260702": 6.0},
                        "RH2M": {"20260701": 70.0, "20260702": 72.0},
                        "WS2M": {"20260701": 2.0, "20260702": 2.4},
                    }
                }
            },
        )

    provider = NasaPowerProvider(client=httpx.Client(transport=httpx.MockTransport(handler)))
    result = provider.get_daily(latitude=12.3, longitude=76.6, start=date(2026, 7, 1), end=date(2026, 7, 2))
    assert result["available"] is True
    assert result["rainfall_total_mm"] == 5.0


def test_geocode_open_meteo_without_network():
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(
            200,
            json={
                "results": [
                    {
                        "name": "Mysore",
                        "latitude": 12.2958,
                        "longitude": 76.6394,
                        "admin1": "Karnataka",
                        "admin2": "Mysuru",
                        "country": "India",
                    }
                ]
            },
        )

    places = geocode_place("Mysore", client=httpx.Client(transport=httpx.MockTransport(handler)))
    assert places[0].latitude == 12.2958
    assert places[0].source == "open-meteo"


def test_india_post_without_network():
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(
            200,
            json=[
                {
                    "Status": "Success",
                    "PostOffice": [
                        {
                            "Name": "Mysore City",
                            "District": "Mysuru",
                            "Block": "Mysuru",
                            "State": "Karnataka",
                        }
                    ],
                }
            ],
        )

    offices = lookup_pincode("570001", client=httpx.Client(transport=httpx.MockTransport(handler)))
    assert offices[0].district == "Mysuru"


@pytest.fixture()
def db_session(tmp_path: Path):
    engine = create_engine(
        f"sqlite:///{tmp_path / 'climate-api.db'}",
        connect_args={"check_same_thread": False},
    )
    tables = [
        Base.metadata.tables["users"],
        Base.metadata.tables["otp_challenges"],
        Base.metadata.tables["auth_tokens"],
        Base.metadata.tables["farms"],
        Base.metadata.tables["weather_cache"],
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


def _auth(client: TestClient) -> dict[str, str]:
    otp_response = client.post("/api/v1/auth/request-otp", json={"phone": "9876500099"})
    otp = otp_response.json()["debug_otp"]
    verify = client.post("/api/v1/auth/verify-otp", json={"phone": "9876500099", "otp": otp})
    return {"Authorization": f"Bearer {verify.json()['access_token']}"}


def test_location_endpoints_use_providers(client, monkeypatch):
    headers = _auth(client)
    monkeypatch.setattr(
        "app.api.v1.location.router.geocode_place",
        lambda q: [
            GeoPlace(
                name="Mandya",
                latitude=12.52,
                longitude=76.9,
                district="Mandya",
                taluk="Mandya",
                state="Karnataka",
                country="India",
                source="open-meteo",
            )
        ],
    )
    monkeypatch.setattr(
        "app.api.v1.location.router.lookup_pincode",
        lambda pin: [],
    )
    geo = client.get("/api/v1/location/geocode?q=Mandya", headers=headers)
    assert geo.status_code == 200
    assert geo.json()["places"][0]["name"] == "Mandya"

    from app.providers.india_post import PincodePlace

    monkeypatch.setattr(
        "app.api.v1.location.router.lookup_pincode",
        lambda pin: [
            PincodePlace(
                pincode="571401",
                office="Mandya HO",
                district="Mandya",
                taluk="Mandya",
                state="Karnataka",
                block="Mandya",
            )
        ],
    )
    pin = client.get("/api/v1/location/pincode/571401", headers=headers)
    assert pin.status_code == 200
    assert pin.json()["offices"][0]["district"] == "Mandya"


def test_weather_extra_endpoints_skip_network_without_coords(client):
    headers = _auth(client)
    farm = client.post(
        "/api/v1/farms",
        json={
            "farm_name": "Climate Farm",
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
    farm_id = farm.json()["id"]
    historical = client.get(f"/api/v1/weather/historical?farm_id={farm_id}", headers=headers)
    assert historical.status_code == 200
    assert historical.json()["available"] is False
    ensemble = client.get(f"/api/v1/weather/ensemble?farm_id={farm_id}", headers=headers)
    assert ensemble.json()["available"] is False
