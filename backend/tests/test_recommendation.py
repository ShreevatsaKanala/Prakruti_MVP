from __future__ import annotations

from pathlib import Path
from uuid import UUID

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

from app.core.database import get_db
from app.main import app
from app.models import Base
from tests.sqlite_helpers import create_farmer_profiles_table_sqlite
from app.models.entities import Recommendation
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
        create_farmer_profiles_table_sqlite(connection)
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
        connection.exec_driver_sql(
            """
            CREATE TABLE weather_cache (
                id TEXT PRIMARY KEY,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                district TEXT NOT NULL,
                taluk TEXT,
                forecast_date TEXT NOT NULL,
                temperature NUMERIC,
                rainfall NUMERIC,
                humidity NUMERIC,
                wind_speed NUMERIC,
                source TEXT,
                ttl INTEGER,
                extended_data TEXT
            )
            """
        )
        connection.exec_driver_sql(
            """
            CREATE TABLE market_prices (
                id TEXT PRIMARY KEY,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                crop TEXT NOT NULL,
                mandi TEXT,
                district TEXT,
                price NUMERIC,
                min_price NUMERIC,
                max_price NUMERIC,
                arrival NUMERIC,
                msp NUMERIC,
                variety TEXT,
                grade TEXT,
                price_date TEXT,
                source TEXT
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


def seed_weather(db_session, *, district: str, taluk: str | None, temperature: str, rainfall: str, humidity: str, source: str = "fixture") -> None:
    db_session.execute(
        text(
            """
        INSERT INTO weather_cache (id, created_at, updated_at, district, taluk, forecast_date, temperature, rainfall, humidity, wind_speed, source, ttl)
        VALUES ('00000000-0000-0000-0000-000000000101', '2026-08-13T00:00:00Z', '2026-08-13T00:00:00Z', :district, :taluk, '2026-08-14T00:00:00Z', :temperature, :rainfall, :humidity, '5.00', :source, 3600)
            """
        ),
        {"district": district, "taluk": taluk, "temperature": temperature, "rainfall": rainfall, "humidity": humidity, "source": source},
    )
    db_session.commit()


def seed_market(db_session, *, crop: str, district: str, price: str, msp: str, arrival: str = "100.00", mandi: str = "Main Mandi", source: str = "fixture") -> None:
    db_session.execute(
        text(
            """
        INSERT INTO market_prices (id, created_at, updated_at, crop, mandi, district, price, arrival, msp, source)
        VALUES (:id, '2026-08-13T00:00:00Z', '2026-08-13T00:00:00Z', :crop, :mandi, :district, :price, :arrival, :msp, :source)
            """
        ),
        {
            "id": f"00000000-0000-0000-0000-{abs(hash(crop)) % (16**12):012x}",
            "crop": crop,
            "district": district,
            "price": price,
            "arrival": arrival,
            "msp": msp,
            "mandi": mandi,
            "source": source,
        },
    )
    db_session.commit()


def extract_recommendation_id(response: dict[str, object]) -> str:
    recommendation_id = response["recommendation_id"]
    assert isinstance(recommendation_id, str)
    return recommendation_id


def insert_context(db_session, weather: bool = False, market: bool = False) -> None:
    if weather:
        seed_weather(db_session, district="Mysuru", taluk="Hunsur", temperature="29.0", rainfall="4.5", humidity="68.0")
    if market:
        seed_market(db_session, crop="paddy", district="Mysuru", price="3100.00", msp="2300.00")
        seed_market(db_session, crop="cotton", district="Mysuru", price="6500.00", msp="6000.00")
        seed_market(db_session, crop="groundnut", district="Mysuru", price="7200.00", msp="5000.00")


def test_recommendation_with_weather_and_market_available(client: TestClient, db_session) -> None:
    auth = authenticate(client, "9100000001")
    farm_id = create_farm(client, str(auth["access_token"]))
    insert_context(db_session, weather=True, market=True)

    response = client.post(
        "/api/v1/recommendation",
        json={"farm_id": farm_id},
        headers=auth_headers(str(auth["access_token"])),
    )

    assert response.status_code == 200
    body = response.json()
    assert body["weather"]["available"] is True
    assert body["market"]["available"] is True
    assert body["weather"]["risk"] in {"low", "medium", "high"}
    assert body["market"]["risk"] in {"supportive", "mixed", "weak"}
    assert body["weather"]["snapshot"]["temperature"] == "29.00"
    assert body["market"]["snapshot"]["records"]["paddy"]["price"] == "3100.00"


def test_weather_unavailable_does_not_block_recommendation(client: TestClient, db_session) -> None:
    auth = authenticate(client, "9100000020")
    farm_id = create_farm(client, str(auth["access_token"]))
    seed_market(db_session, crop="paddy", district="Mysuru", price="3100.00", msp="2300.00")

    response = client.post(
        "/api/v1/recommendation",
        json={"farm_id": farm_id},
        headers=auth_headers(str(auth["access_token"])),
    )

    assert response.status_code == 200
    body = response.json()
    assert body["weather"]["available"] is False
    assert body["weather"]["risk"] == "unavailable"
    assert "unavailable" in body["notes"].lower()


def test_market_unavailable_does_not_block_recommendation(client: TestClient, db_session) -> None:
    auth = authenticate(client, "9100000021")
    farm_id = create_farm(client, str(auth["access_token"]))
    seed_weather(db_session, district="Mysuru", taluk="Hunsur", temperature="29.0", rainfall="4.5", humidity="68.0")

    response = client.post(
        "/api/v1/recommendation",
        json={"farm_id": farm_id},
        headers=auth_headers(str(auth["access_token"])),
    )

    assert response.status_code == 200
    body = response.json()
    assert body["market"]["available"] is False
    assert body["market"]["risk"] == "unavailable"
    assert "unavailable" in body["notes"].lower()


def test_both_weather_and_market_unavailable_still_generate_recommendation(client: TestClient) -> None:
    auth = authenticate(client, "9100000022")
    farm_id = create_farm(client, str(auth["access_token"]), latitude=None, longitude=None)

    response = client.post(
        "/api/v1/recommendation",
        json={"farm_id": farm_id},
        headers=auth_headers(str(auth["access_token"])),
    )

    assert response.status_code == 200
    body = response.json()
    assert body["weather"]["available"] is False
    assert body["market"]["available"] is False
    assert body["notes"].lower().count("unavailable") >= 2


def test_farm_without_coordinates_still_generates_recommendation(client: TestClient, db_session) -> None:
    auth = authenticate(client, "9100000023")
    farm_id = create_farm(
        client,
        str(auth["access_token"]),
        latitude=None,
        longitude=None,
        district="Mysuru",
        taluk="Hunsur",
    )
    insert_context(db_session, weather=True, market=True)

    response = client.post(
        "/api/v1/recommendation",
        json={"farm_id": farm_id},
        headers=auth_headers(str(auth["access_token"])),
    )

    assert response.status_code == 200
    body = response.json()
    assert body["farm"]["latitude"] is None
    assert body["farm"]["longitude"] is None
    assert body["weather"]["available"] is True


def test_scoring_changes_when_context_changes(client: TestClient, db_session) -> None:
    auth = authenticate(client, "9100000024")
    farm_id = create_farm(client, str(auth["access_token"]), soil_type="black", irrigation="drip", water_source="borewell")

    baseline_response = client.post(
        "/api/v1/recommendation",
        json={"farm_id": farm_id},
        headers=auth_headers(str(auth["access_token"])),
    )
    assert baseline_response.status_code == 200
    baseline_top = baseline_response.json()["top_crops"][0]

    insert_context(db_session, weather=True, market=True)

    influenced_response = client.post(
        "/api/v1/recommendation",
        json={"farm_id": farm_id},
        headers=auth_headers(str(auth["access_token"])),
    )
    assert influenced_response.status_code == 200
    influenced_top = influenced_response.json()["top_crops"][0]

    assert baseline_top["crop_name"] != influenced_top["crop_name"] or baseline_top["score"] != influenced_top["score"]


def test_weather_and_market_context_are_persisted(client: TestClient, db_session) -> None:
    auth = authenticate(client, "9100000025")
    farm_id = create_farm(client, str(auth["access_token"]))
    insert_context(db_session, weather=True, market=True)

    response = client.post(
        "/api/v1/recommendation",
        json={"farm_id": farm_id},
        headers=auth_headers(str(auth["access_token"])),
    )

    assert response.status_code == 200
    recommendation_id = response.json()["recommendation_id"]
    record = db_session.get(Recommendation, UUID(recommendation_id))
    assert record is not None
    assert record.weather_snapshot is not None
    assert record.market_snapshot is not None
    assert record.reasoning_json is not None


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
        "weather",
        "market",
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
            weather={"available": False, "risk": "unavailable", "summary": "stub", "snapshot": None},
            market={"available": False, "risk": "unavailable", "summary": "stub", "snapshot": None},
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

def test_recommendations_differ_across_substantially_different_farms(client: TestClient, db_session) -> None:
    """Two farms with materially different soil/irrigation/area must not get
    identical rankings — the rule engine must respond to farm inputs."""
    auth_a = authenticate(client, "9100000031")
    auth_b = authenticate(client, "9100000032")
    insert_context(db_session, weather=True, market=True)

    farm_small_sandy = create_farm(
        client,
        str(auth_a["access_token"]),
        soil_type="sandy",
        irrigation="rainfed",
        water_source="rain",
        area="1.00",
    )
    farm_large_clay = create_farm(
        client,
        str(auth_b["access_token"]),
        soil_type="clay",
        irrigation="canal",
        water_source="canal",
        area="12.00",
    )

    resp_a = client.post(
        "/api/v1/recommendation",
        json={"farm_id": farm_small_sandy},
        headers=auth_headers(str(auth_a["access_token"])),
    )
    resp_b = client.post(
        "/api/v1/recommendation",
        json={"farm_id": farm_large_clay},
        headers=auth_headers(str(auth_b["access_token"])),
    )
    assert resp_a.status_code == 200 and resp_b.status_code == 200
    body_a = resp_a.json()
    body_b = resp_b.json()

    top_a = [(c["crop_name"], c["score"]) for c in body_a["top_crops"]]
    top_b = [(c["crop_name"], c["score"]) for c in body_b["top_crops"]]

    # The number-one crop must respond to the different farm profiles.
    assert top_a[0][0] != top_b[0][0], (top_a, top_b)
    # Scores themselves must differ too (not just ordering).
    assert [s for _, s in top_a] != [s for _, s in top_b]


def test_recommendation_strength_matches_confidence(client: TestClient) -> None:
    """recommendation_strength mirrors confidence and both are 0..1."""
    auth = authenticate(client, "9100000033")
    farm_id = create_farm(client, str(auth["access_token"]))
    response = client.post(
        "/api/v1/recommendation",
        json={"farm_id": farm_id},
        headers=auth_headers(str(auth["access_token"])),
    )
    assert response.status_code == 200
    body = response.json()
    strength = float(body["recommendation_strength"])
    conf = float(body["confidence"])
    assert strength == conf
    assert 0.0 <= strength <= 1.0
