from __future__ import annotations

from pathlib import Path
from uuid import UUID

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.database import get_db
from app.main import app
from app.models import Base
from app.schemas.recommendation import RecommendationResponse
from app.services.recommendation import RecommendationService


@pytest.fixture()
def db_session(tmp_path: Path):
    db_path = tmp_path / "recommendation-test.db"
    engine = create_engine(
        f"sqlite:///{db_path}",
        connect_args={"check_same_thread": False},
    )
    tables = [
        Base.metadata.tables["users"],
        Base.metadata.tables["otp_challenges"],
        Base.metadata.tables["auth_tokens"],
        Base.metadata.tables["farms"],
    ]
    Base.metadata.create_all(bind=engine, tables=tables)
    with engine.begin() as connection:
        connection.exec_driver_sql(
            """
            CREATE TABLE recommendations (
                id TEXT PRIMARY KEY,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                user_id TEXT NOT NULL,
                farm_id TEXT NOT NULL,
                season TEXT NOT NULL,
                weather_snapshot TEXT,
                market_snapshot TEXT,
                soil_snapshot TEXT,
                recommendation_version TEXT NOT NULL,
                confidence NUMERIC,
                reasoning_json TEXT
            )
            """
        )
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
    assert otp

    verify_response = client.post(
        "/api/v1/auth/verify-otp",
        json={"phone": phone, "otp": otp},
    )
    assert verify_response.status_code == 200
    return verify_response.json()


def farm_payload(**overrides: object) -> dict[str, object]:
    payload: dict[str, object] = {
        "farm_name": "Recommendation Farm",
        "district": "Mysuru",
        "taluk": "Hunsur",
        "village": "Yelwal",
        "latitude": "12.345678",
        "longitude": "76.543210",
        "area": "12.50",
        "unit": "acre",
        "soil_type": "black",
        "water_source": "borewell",
        "irrigation": "drip",
    }
    payload.update(overrides)
    return payload


def auth_headers(access_token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {access_token}"}


def create_farm(client: TestClient, access_token: str, **overrides: object) -> str:
    response = client.post(
        "/api/v1/farms",
        json=farm_payload(**overrides),
        headers=auth_headers(access_token),
    )
    assert response.status_code == 201
    return response.json()["id"]


def extract_recommendation_id(response: dict[str, object]) -> str:
    recommendation_id = response["recommendation_id"]
    assert isinstance(recommendation_id, str)
    return recommendation_id


def test_authenticated_recommendation_request_succeeds(client: TestClient) -> None:
    auth = authenticate(client, "9100000001")
    farm_id = create_farm(client, str(auth["access_token"]))

    response = client.post(
        "/api/v1/recommendation",
        json={"farm_id": farm_id},
        headers=auth_headers(str(auth["access_token"])),
    )

    assert response.status_code == 200
    body = response.json()
    assert body["farm"]["id"] == farm_id
    assert body["engine_type"] == "rule-based-mvp"
    assert len(body["top_crops"]) == 3
    assert extract_recommendation_id(body)


def test_generated_response_contains_persisted_recommendation_id(client: TestClient) -> None:
    auth = authenticate(client, "9100000012")
    farm_id = create_farm(client, str(auth["access_token"]))

    response = client.post(
        "/api/v1/recommendation",
        json={"farm_id": farm_id},
        headers=auth_headers(str(auth["access_token"])),
    )

    assert response.status_code == 200
    body = response.json()
    recommendation_id = extract_recommendation_id(body)
    assert recommendation_id != farm_id


def test_unauthenticated_request_is_rejected(client: TestClient) -> None:
    response = client.post("/api/v1/recommendation", json={"farm_id": "00000000-0000-0000-0000-000000000000"})

    assert response.status_code == 401


def test_valid_farm_id_works(client: TestClient) -> None:
    auth = authenticate(client, "9100000002")
    farm_id = create_farm(client, str(auth["access_token"]), soil_type="red", irrigation="sprinkler")

    response = client.post(
        "/api/v1/recommendation",
        json={"farm_id": farm_id},
        headers=auth_headers(str(auth["access_token"])),
    )

    assert response.status_code == 200
    assert response.json()["farm"]["id"] == farm_id


def test_nonexistent_farm_returns_404(client: TestClient) -> None:
    auth = authenticate(client, "9100000003")

    response = client.post(
        "/api/v1/recommendation",
        json={"farm_id": "00000000-0000-0000-0000-000000000000"},
        headers=auth_headers(str(auth["access_token"])),
    )

    assert response.status_code == 404


def test_another_users_farm_cannot_be_queried(client: TestClient) -> None:
    owner = authenticate(client, "9100000004")
    intruder = authenticate(client, "9100000005")
    farm_id = create_farm(client, str(owner["access_token"]), farm_name="Private Farm")

    response = client.post(
        "/api/v1/recommendation",
        json={"farm_id": farm_id},
        headers=auth_headers(str(intruder["access_token"])),
    )

    assert response.status_code == 404


def test_response_follows_defined_schema(client: TestClient) -> None:
    auth = authenticate(client, "9100000006")
    farm_id = create_farm(client, str(auth["access_token"]), soil_type="loam", water_source="canal")

    response = client.post(
        "/api/v1/recommendation",
        json={"farm_id": farm_id},
        headers=auth_headers(str(auth["access_token"])),
    )

    assert response.status_code == 200
    body = response.json()
    assert set(body.keys()) >= {
        "recommendation_id",
        "farm",
        "engine_type",
        "rule_version",
        "confidence",
        "generated_at",
        "top_crops",
        "alternatives",
        "notes",
    }
    assert len(body["top_crops"]) == 3
    assert len({item["crop_name"] for item in body["top_crops"]}) == 3


def test_generation_persists_record_and_history_returns_newest_first(client: TestClient) -> None:
    auth = authenticate(client, "9100000013")
    headers = auth_headers(str(auth["access_token"]))
    first_farm = create_farm(client, str(auth["access_token"]), farm_name="First Farm")
    second_farm = create_farm(client, str(auth["access_token"]), farm_name="Second Farm", soil_type="red")

    first_response = client.post("/api/v1/recommendation", json={"farm_id": first_farm}, headers=headers)
    second_response = client.post("/api/v1/recommendation", json={"farm_id": second_farm}, headers=headers)

    assert first_response.status_code == 200
    assert second_response.status_code == 200

    history_response = client.get("/api/v1/recommendation/history", headers=headers)
    assert history_response.status_code == 200
    history = history_response.json()
    assert len(history) >= 2
    assert history[0]["recommendation_id"] == second_response.json()["recommendation_id"]
    assert history[1]["recommendation_id"] == first_response.json()["recommendation_id"]


def test_another_users_recommendations_are_not_visible_in_history(client: TestClient) -> None:
    owner = authenticate(client, "9100000014")
    intruder = authenticate(client, "9100000015")
    owner_headers = auth_headers(str(owner["access_token"]))
    intruder_headers = auth_headers(str(intruder["access_token"]))

    owner_farm = create_farm(client, str(owner["access_token"]), farm_name="Owner Farm")
    intruder_farm = create_farm(client, str(intruder["access_token"]), farm_name="Intruder Farm")

    owner_rec = client.post("/api/v1/recommendation", json={"farm_id": owner_farm}, headers=owner_headers)
    intruder_rec = client.post("/api/v1/recommendation", json={"farm_id": intruder_farm}, headers=intruder_headers)

    assert owner_rec.status_code == 200
    assert intruder_rec.status_code == 200

    owner_history = client.get("/api/v1/recommendation/history", headers=owner_headers)
    owner_ids = {item["recommendation_id"] for item in owner_history.json()}
    assert intruder_rec.json()["recommendation_id"] not in owner_ids


def test_single_recommendation_retrieval_works(client: TestClient) -> None:
    auth = authenticate(client, "9100000016")
    headers = auth_headers(str(auth["access_token"]))
    farm_id = create_farm(client, str(auth["access_token"]), farm_name="Lookup Farm")
    create_response = client.post("/api/v1/recommendation", json={"farm_id": farm_id}, headers=headers)
    recommendation_id = create_response.json()["recommendation_id"]

    response = client.get(f"/api/v1/recommendation/{recommendation_id}", headers=headers)

    assert response.status_code == 200
    assert response.json()["recommendation_id"] == recommendation_id


def test_another_users_recommendation_returns_404(client: TestClient) -> None:
    owner = authenticate(client, "9100000017")
    intruder = authenticate(client, "9100000018")
    owner_headers = auth_headers(str(owner["access_token"]))
    intruder_headers = auth_headers(str(intruder["access_token"]))
    farm_id = create_farm(client, str(owner["access_token"]), farm_name="Private Recommendation Farm")
    recommendation_id = client.post("/api/v1/recommendation", json={"farm_id": farm_id}, headers=owner_headers).json()["recommendation_id"]

    response = client.get(f"/api/v1/recommendation/{recommendation_id}", headers=intruder_headers)

    assert response.status_code == 404


def test_nonexistent_recommendation_returns_404(client: TestClient) -> None:
    auth = authenticate(client, "9100000019")

    response = client.get(
        "/api/v1/recommendation/00000000-0000-0000-0000-000000000000",
        headers=auth_headers(str(auth["access_token"])),
    )

    assert response.status_code == 404


def test_unauthenticated_history_is_rejected(client: TestClient) -> None:
    response = client.get("/api/v1/recommendation/history")

    assert response.status_code == 401


def test_unauthenticated_single_retrieval_is_rejected(client: TestClient) -> None:
    response = client.get("/api/v1/recommendation/00000000-0000-0000-0000-000000000000")

    assert response.status_code == 401


def test_recommendation_service_is_invoked(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    auth = authenticate(client, "9100000007")
    farm_id = create_farm(client, str(auth["access_token"]), farm_name="Invocation Farm")
    called: dict[str, object] = {}

    def fake_generate(self, *, user_id, farm_id):
        called["user_id"] = str(user_id)
        called["farm_id"] = str(farm_id)
        return RecommendationResponse(
            recommendation_id="rec-test",
            farm={
                "id": str(farm_id),
                "farm_name": "Invocation Farm",
                "district": "Mysuru",
                "taluk": "Hunsur",
                "village": "Yelwal",
                "latitude": None,
                "longitude": None,
                "area": "12.50",
                "unit": "acre",
                "soil_type": "black",
                "water_source": "borewell",
                "irrigation": "drip",
            },
            engine_type="rule-based-mvp",
            rule_version="rule-based-mvp-v1",
            confidence="0.80",
            generated_at="2026-08-13T00:00:00Z",
            top_crops=[],
            alternatives=[],
            notes="stub",
        )

    monkeypatch.setattr(RecommendationService, "generate_recommendation", fake_generate)

    response = client.post(
        "/api/v1/recommendation",
        json={"farm_id": farm_id},
        headers=auth_headers(str(auth["access_token"])),
    )

    assert response.status_code == 200
    assert called == {"user_id": auth["user"]["id"], "farm_id": farm_id}


def test_existing_farm_and_auth_tests_remain_green(client: TestClient) -> None:
    auth = authenticate(client, "9100000008")
    farm_id = create_farm(client, str(auth["access_token"]), farm_name="Baseline Farm")

    farm_response = client.get("/api/v1/farms", headers=auth_headers(str(auth["access_token"])))
    recommendation_response = client.post(
        "/api/v1/recommendation",
        json={"farm_id": farm_id},
        headers=auth_headers(str(auth["access_token"])),
    )

    assert farm_response.status_code == 200
    assert recommendation_response.status_code == 200