from __future__ import annotations

from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.database import get_db
from app.main import app
from app.models import Base
from tests.sqlite_helpers import create_farmer_profiles_table_sqlite


@pytest.fixture()
def db_session(tmp_path: Path):
    db_path = tmp_path / "onboarding-test.db"
    engine = create_engine(
        f"sqlite:///{db_path}",
        connect_args={"check_same_thread": False},
    )
    tables = [
        Base.metadata.tables["users"],
        Base.metadata.tables["otp_challenges"],
        Base.metadata.tables["auth_tokens"],
        Base.metadata.tables["farms"],
        Base.metadata.tables["farm_plots"],
        Base.metadata.tables["farm_season_crops"],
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
    request_response = client.post("/api/v1/auth/request-otp", json={"phone": phone})
    assert request_response.status_code == 200
    otp = request_response.json()["debug_otp"]
    verify_response = client.post(
        "/api/v1/auth/verify-otp",
        json={"phone": phone, "otp": otp},
    )
    assert verify_response.status_code == 200
    return verify_response.json()


def auth_headers(access_token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {access_token}"}


def complete_pre_sowing_onboarding(client: TestClient, headers: dict[str, str]) -> None:
    client.put(
        "/api/v1/onboarding/profile",
        json={"full_name": "Ramesh Kumar", "preferred_language": "en"},
        headers=headers,
    )
    client.put(
        "/api/v1/onboarding/location",
        json={
            "district": "Mysuru",
            "taluk": "Hunsur",
            "hobli": "Yelwal",
            "village": "Yelwal",
            "latitude": "12.300000",
            "longitude": "76.650000",
        },
        headers=headers,
    )
    client.put(
        "/api/v1/onboarding/farm",
        json={
            "farm_name": "Home Farm",
            "area": "5.00",
            "unit": "acre",
            "ownership_type": "own",
            "plot_count": 2,
        },
        headers=headers,
    )
    client.put(
        "/api/v1/onboarding/soil",
        json={
            "plots": [
                {"plot_number": 1, "soil_type": "black"},
                {"plot_number": 2, "soil_type": "red"},
            ],
        },
        headers=headers,
    )
    client.put(
        "/api/v1/onboarding/irrigation",
        json={
            "plots": [
                {"plot_number": 1, "irrigation": "drip", "water_source": "borewell"},
                {"plot_number": 2, "irrigation": "flood", "water_source": "canal"},
            ],
        },
        headers=headers,
    )
    client.put(
        "/api/v1/onboarding/history",
        json={"previous_season_crop": "maize", "season_before_crop": "cotton"},
        headers=headers,
    )
    client.put(
        "/api/v1/onboarding/season",
        json={"has_sown_this_season": False},
        headers=headers,
    )
    complete_response = client.post("/api/v1/onboarding/complete", headers=headers)
    assert complete_response.status_code == 200


def test_onboarding_status_starts_incomplete(client: TestClient) -> None:
    auth = authenticate(client, "9100000001")
    headers = auth_headers(str(auth["access_token"]))

    response = client.get("/api/v1/onboarding", headers=headers)

    assert response.status_code == 200
    body = response.json()
    assert body["onboarding_completed"] is False
    assert body["current_step"] == "profile"
    assert body["phone"] == "9100000001"


def test_profile_update_and_auth_me(client: TestClient) -> None:
    auth = authenticate(client, "9100000002")
    headers = auth_headers(str(auth["access_token"]))

    profile_response = client.put(
        "/api/v1/onboarding/profile",
        json={"full_name": "Suresh", "preferred_language": "kn"},
        headers=headers,
    )
    assert profile_response.status_code == 200
    assert profile_response.json()["full_name"] == "Suresh"
    assert profile_response.json()["preferred_language"] == "kn"

    me_response = client.get("/api/v1/auth/me", headers=headers)
    assert me_response.status_code == 200
    me_body = me_response.json()
    assert me_body["full_name"] == "Suresh"
    assert me_body["preferred_language"] == "kn"
    assert me_body["onboarding_completed"] is False


def test_patch_auth_me_updates_profile(client: TestClient) -> None:
    auth = authenticate(client, "9100000003")
    headers = auth_headers(str(auth["access_token"]))

    response = client.patch(
        "/api/v1/auth/me",
        json={"full_name": "Anita", "preferred_language": "en"},
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["full_name"] == "Anita"


def test_pre_sowing_onboarding_complete_flow(client: TestClient) -> None:
    auth = authenticate(client, "9100000004")
    headers = auth_headers(str(auth["access_token"]))

    complete_pre_sowing_onboarding(client, headers)

    status_response = client.get("/api/v1/onboarding", headers=headers)
    body = status_response.json()
    assert body["onboarding_completed"] is True
    assert body["season_phase"] == "pre_sowing"
    assert body["has_sown_this_season"] is False
    assert body["farm"]["plot_count"] == 2
    assert len(body["farm"]["plots"]) == 2
    assert body["season_crop"] is None

    me_response = client.get("/api/v1/auth/me", headers=headers)
    assert me_response.json()["onboarding_completed"] is True


def test_in_season_branch_persists_crop_state(client: TestClient) -> None:
    auth = authenticate(client, "9100000005")
    headers = auth_headers(str(auth["access_token"]))

    client.put(
        "/api/v1/onboarding/profile",
        json={"full_name": "Gopal", "preferred_language": "en"},
        headers=headers,
    )
    client.put(
        "/api/v1/onboarding/location",
        json={"district": "Mysuru", "taluk": "Hunsur", "village": "Yelwal"},
        headers=headers,
    )
    client.put(
        "/api/v1/onboarding/farm",
        json={
            "farm_name": "Season Farm",
            "area": "3.00",
            "unit": "acre",
            "ownership_type": "lease",
            "plot_count": 1,
        },
        headers=headers,
    )
    client.put(
        "/api/v1/onboarding/soil",
        json={"plots": [{"plot_number": 1, "soil_type": "black"}]},
        headers=headers,
    )
    client.put(
        "/api/v1/onboarding/irrigation",
        json={"plots": [{"plot_number": 1, "irrigation": "drip", "water_source": "borewell"}]},
        headers=headers,
    )
    client.put(
        "/api/v1/onboarding/history",
        json={"previous_season_crop": "paddy", "season_before_crop": "ragi"},
        headers=headers,
    )
    season_response = client.put(
        "/api/v1/onboarding/season",
        json={
            "has_sown_this_season": True,
            "crop": "cotton",
            "crop_age_band": "1_2_months",
            "crop_condition": "some_problems",
        },
        headers=headers,
    )
    assert season_response.status_code == 200
    season_body = season_response.json()
    assert season_body["season_phase"] == "in_season"
    assert season_body["season_crop"]["crop"] == "cotton"

    complete_response = client.post("/api/v1/onboarding/complete", headers=headers)
    assert complete_response.status_code == 200


def test_in_season_requires_crop_details(client: TestClient) -> None:
    auth = authenticate(client, "9100000006")
    headers = auth_headers(str(auth["access_token"]))

    client.put(
        "/api/v1/onboarding/profile",
        json={"full_name": "Farmer", "preferred_language": "en"},
        headers=headers,
    )
    client.put(
        "/api/v1/onboarding/location",
        json={"district": "Mysuru", "taluk": "Hunsur", "village": "Yelwal"},
        headers=headers,
    )
    client.put(
        "/api/v1/onboarding/farm",
        json={
            "farm_name": "Farm",
            "area": "2.00",
            "unit": "acre",
            "ownership_type": "own",
            "plot_count": 1,
        },
        headers=headers,
    )
    client.put(
        "/api/v1/onboarding/soil",
        json={"plots": [{"plot_number": 1, "soil_type": "black"}]},
        headers=headers,
    )
    client.put(
        "/api/v1/onboarding/irrigation",
        json={"plots": [{"plot_number": 1, "irrigation": "drip", "water_source": "borewell"}]},
        headers=headers,
    )
    client.put(
        "/api/v1/onboarding/history",
        json={"previous_season_crop": "maize", "season_before_crop": "cotton"},
        headers=headers,
    )

    response = client.put(
        "/api/v1/onboarding/season",
        json={"has_sown_this_season": True},
        headers=headers,
    )

    assert response.status_code == 400


def test_location_rejects_empty_taluk(client: TestClient) -> None:
    auth = authenticate(client, "9100000010")
    headers = auth_headers(str(auth["access_token"]))
    client.put(
        "/api/v1/onboarding/profile",
        json={"full_name": "Location Test", "preferred_language": "en"},
        headers=headers,
    )
    response = client.put(
        "/api/v1/onboarding/location",
        json={"district": "Bangalore Urban", "taluk": "", "village": "Hebbal"},
        headers=headers,
    )
    assert response.status_code == 422


def test_location_rejects_empty_village(client: TestClient) -> None:
    auth = authenticate(client, "9100000011")
    headers = auth_headers(str(auth["access_token"]))
    client.put(
        "/api/v1/onboarding/profile",
        json={"full_name": "Location Test", "preferred_language": "en"},
        headers=headers,
    )
    response = client.put(
        "/api/v1/onboarding/location",
        json={"district": "Bangalore Urban", "taluk": "Bengaluru North", "village": ""},
        headers=headers,
    )
    assert response.status_code == 422


def test_location_rejects_whitespace_only_values(client: TestClient) -> None:
    auth = authenticate(client, "9100000012")
    headers = auth_headers(str(auth["access_token"]))
    client.put(
        "/api/v1/onboarding/profile",
        json={"full_name": "Location Test", "preferred_language": "en"},
        headers=headers,
    )
    response = client.put(
        "/api/v1/onboarding/location",
        json={"district": "Mysuru", "taluk": "   ", "village": "   "},
        headers=headers,
    )
    assert response.status_code == 422


def test_location_accepts_text_taluk_without_dropdown_data(client: TestClient) -> None:
    auth = authenticate(client, "9100000013")
    headers = auth_headers(str(auth["access_token"]))
    client.put(
        "/api/v1/onboarding/profile",
        json={"full_name": "Location Test", "preferred_language": "en"},
        headers=headers,
    )
    response = client.put(
        "/api/v1/onboarding/location",
        json={
            "district": "Bangalore Urban",
            "taluk": "Bengaluru North",
            "village": "Hebbal",
            "latitude": "12.906698",
            "longitude": "77.488190",
        },
        headers=headers,
    )
    assert response.status_code == 200
    body = response.json()
    assert body["district"] == "Bangalore Urban"
    assert body["taluk"] == "Bengaluru North"
    assert body["village"] == "Hebbal"


def test_complete_rejected_when_incomplete(client: TestClient) -> None:
    auth = authenticate(client, "9100000007")
    headers = auth_headers(str(auth["access_token"]))

    response = client.post("/api/v1/onboarding/complete", headers=headers)

    assert response.status_code == 400


def test_unauthenticated_onboarding_rejected(client: TestClient) -> None:
    response = client.get("/api/v1/onboarding")
    assert response.status_code == 401


def test_onboarding_data_isolated_between_users(client: TestClient) -> None:
    owner = authenticate(client, "9100000008")
    intruder = authenticate(client, "9100000009")
    owner_headers = auth_headers(str(owner["access_token"]))
    intruder_headers = auth_headers(str(intruder["access_token"]))

    complete_pre_sowing_onboarding(client, owner_headers)

    intruder_status = client.get("/api/v1/onboarding", headers=intruder_headers)
    assert intruder_status.json()["onboarding_completed"] is False
    assert intruder_status.json()["farm"] is None


def test_soil_validation_requires_all_plots(client: TestClient) -> None:
    auth = authenticate(client, "9100000010")
    headers = auth_headers(str(auth["access_token"]))

    client.put(
        "/api/v1/onboarding/profile",
        json={"full_name": "Plot Farmer", "preferred_language": "en"},
        headers=headers,
    )
    client.put(
        "/api/v1/onboarding/location",
        json={"district": "Mysuru", "taluk": "Hunsur", "village": "Yelwal"},
        headers=headers,
    )
    client.put(
        "/api/v1/onboarding/farm",
        json={
            "farm_name": "Plots Farm",
            "area": "4.00",
            "unit": "acre",
            "ownership_type": "own",
            "plot_count": 2,
        },
        headers=headers,
    )

    response = client.put(
        "/api/v1/onboarding/soil",
        json={"plots": [{"plot_number": 1, "soil_type": "black"}]},
        headers=headers,
    )

    assert response.status_code == 400
