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


@pytest.fixture()
def db_session(tmp_path: Path):
    db_path = tmp_path / "test.db"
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
        "farm_name": "North Farm",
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


def test_authenticated_farm_creation(client: TestClient) -> None:
    auth = authenticate(client, "9000000001")

    response = client.post(
        "/api/v1/farms",
        json=farm_payload(),
        headers=auth_headers(str(auth["access_token"])),
    )

    assert response.status_code == 201
    body = response.json()
    assert body["farm_name"] == "North Farm"
    assert body["user_id"] == auth["user"]["id"]
    assert body["district"] == "Mysuru"


def test_list_farms(client: TestClient) -> None:
    auth = authenticate(client, "9000000002")
    headers = auth_headers(str(auth["access_token"]))
    client.post("/api/v1/farms", json=farm_payload(farm_name="List Farm"), headers=headers)

    response = client.get("/api/v1/farms", headers=headers)

    assert response.status_code == 200
    body = response.json()
    assert len(body) == 1
    assert body[0]["farm_name"] == "List Farm"


def test_get_one_farm(client: TestClient) -> None:
    auth = authenticate(client, "9000000003")
    headers = auth_headers(str(auth["access_token"]))
    create_response = client.post("/api/v1/farms", json=farm_payload(farm_name="Read Farm"), headers=headers)
    farm_id = create_response.json()["id"]

    response = client.get(f"/api/v1/farms/{farm_id}", headers=headers)

    assert response.status_code == 200
    assert response.json()["id"] == farm_id
    assert response.json()["farm_name"] == "Read Farm"


def test_update_farm(client: TestClient) -> None:
    auth = authenticate(client, "9000000004")
    headers = auth_headers(str(auth["access_token"]))
    create_response = client.post("/api/v1/farms", json=farm_payload(farm_name="Old Farm"), headers=headers)
    farm_id = create_response.json()["id"]

    response = client.patch(
        f"/api/v1/farms/{farm_id}",
        json={"farm_name": "Updated Farm", "area": "15.00"},
        headers=headers,
    )

    assert response.status_code == 200
    body = response.json()
    assert body["farm_name"] == "Updated Farm"
    assert body["id"] == farm_id


def test_delete_farm(client: TestClient) -> None:
    auth = authenticate(client, "9000000005")
    headers = auth_headers(str(auth["access_token"]))
    create_response = client.post("/api/v1/farms", json=farm_payload(farm_name="Delete Farm"), headers=headers)
    farm_id = create_response.json()["id"]

    delete_response = client.delete(f"/api/v1/farms/{farm_id}", headers=headers)

    assert delete_response.status_code == 204
    get_response = client.get(f"/api/v1/farms/{farm_id}", headers=headers)
    assert get_response.status_code == 404
    list_response = client.get("/api/v1/farms", headers=headers)
    assert list_response.status_code == 200
    assert list_response.json() == []


def test_unauthenticated_access_rejected(client: TestClient) -> None:
    response = client.post("/api/v1/farms", json=farm_payload())

    assert response.status_code == 401


def test_ownership_isolation_between_two_users(client: TestClient) -> None:
    owner = authenticate(client, "9000000006")
    intruder = authenticate(client, "9000000007")
    owner_headers = auth_headers(str(owner["access_token"]))
    intruder_headers = auth_headers(str(intruder["access_token"]))
    create_response = client.post(
        "/api/v1/farms",
        json=farm_payload(farm_name="Private Farm"),
        headers=owner_headers,
    )
    farm_id = create_response.json()["id"]

    response = client.get(f"/api/v1/farms/{farm_id}", headers=intruder_headers)

    assert response.status_code == 404


def test_nonexistent_farm_returns_404(client: TestClient) -> None:
    auth = authenticate(client, "9000000008")
    headers = auth_headers(str(auth["access_token"]))

    response = client.get(f"/api/v1/farms/{UUID(int=0)}", headers=headers)

    assert response.status_code == 404


def test_partial_patch_updates_only_provided_fields(client: TestClient) -> None:
    auth = authenticate(client, "9000000009")
    headers = auth_headers(str(auth["access_token"]))
    create_response = client.post("/api/v1/farms", json=farm_payload(farm_name="Patch Farm"), headers=headers)
    farm_id = create_response.json()["id"]

    response = client.patch(
        f"/api/v1/farms/{farm_id}",
        json={"farm_name": "Patch Farm Updated"},
        headers=headers,
    )

    assert response.status_code == 200
    body = response.json()
    assert body["farm_name"] == "Patch Farm Updated"
    assert body["area"] == "12.50"
    assert body["district"] == "Mysuru"


def test_invalid_latitude_and_negative_area_are_rejected(client: TestClient) -> None:
    auth = authenticate(client, "9000000010")
    headers = auth_headers(str(auth["access_token"]))

    invalid_latitude = client.post(
        "/api/v1/farms",
        json=farm_payload(latitude="91"),
        headers=headers,
    )
    invalid_area = client.post(
        "/api/v1/farms",
        json=farm_payload(area="-1"),
        headers=headers,
    )

    assert invalid_latitude.status_code == 422
    assert invalid_area.status_code == 422


def test_missing_required_create_fields_are_rejected(client: TestClient) -> None:
    auth = authenticate(client, "9000000011")
    headers = auth_headers(str(auth["access_token"]))

    response = client.post(
        "/api/v1/farms",
        json={"farm_name": "Incomplete Farm"},
        headers=headers,
    )

    assert response.status_code == 422


def test_soft_deleted_farm_name_can_be_reused(client: TestClient) -> None:
    auth = authenticate(client, "9000000012")
    headers = auth_headers(str(auth["access_token"]))
    create_response = client.post(
        "/api/v1/farms",
        json=farm_payload(farm_name="Test Farm"),
        headers=headers,
    )
    assert create_response.status_code == 201
    farm_id = create_response.json()["id"]

    delete_response = client.delete(f"/api/v1/farms/{farm_id}", headers=headers)
    assert delete_response.status_code == 204

    recreate_response = client.post(
        "/api/v1/farms",
        json=farm_payload(farm_name="Test Farm"),
        headers=headers,
    )
    assert recreate_response.status_code == 201
    assert recreate_response.json()["farm_name"] == "Test Farm"
    assert recreate_response.json()["id"] != farm_id


def test_active_duplicate_farm_name_is_rejected(client: TestClient) -> None:
    auth = authenticate(client, "9000000013")
    headers = auth_headers(str(auth["access_token"]))
    first_response = client.post(
        "/api/v1/farms",
        json=farm_payload(farm_name="Duplicate Farm"),
        headers=headers,
    )
    assert first_response.status_code == 201

    duplicate_response = client.post(
        "/api/v1/farms",
        json=farm_payload(farm_name="Duplicate Farm"),
        headers=headers,
    )
    assert duplicate_response.status_code != 201


def test_soft_deleted_farm_name_can_be_reused(client: TestClient) -> None:
    auth = authenticate(client, "9000000012")
    headers = auth_headers(str(auth["access_token"]))
    create_response = client.post(
        "/api/v1/farms",
        json=farm_payload(farm_name="Test Farm"),
        headers=headers,
    )
    assert create_response.status_code == 201
    farm_id = create_response.json()["id"]

    delete_response = client.delete(f"/api/v1/farms/{farm_id}", headers=headers)
    assert delete_response.status_code == 204

    recreate_response = client.post(
        "/api/v1/farms",
        json=farm_payload(farm_name="Test Farm"),
        headers=headers,
    )
    assert recreate_response.status_code == 201
    assert recreate_response.json()["farm_name"] == "Test Farm"
    assert recreate_response.json()["id"] != farm_id


def test_active_duplicate_farm_name_is_rejected(client: TestClient) -> None:
    auth = authenticate(client, "9000000013")
    headers = auth_headers(str(auth["access_token"]))
    first_response = client.post(
        "/api/v1/farms",
        json=farm_payload(farm_name="Duplicate Farm"),
        headers=headers,
    )
    assert first_response.status_code == 201

    duplicate_response = client.post(
        "/api/v1/farms",
        json=farm_payload(farm_name="Duplicate Farm"),
        headers=headers,
    )
    assert duplicate_response.status_code != 201