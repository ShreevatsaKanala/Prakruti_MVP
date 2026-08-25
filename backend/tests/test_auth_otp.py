from __future__ import annotations

from datetime import datetime, timedelta, timezone
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.database import get_db
from app.core.security import hash_otp
from app.main import app
from app.models import Base
from app.models.entities import OTPChallenge
from tests.sqlite_helpers import create_farmer_profiles_table_sqlite


@pytest.fixture()
def db_session(tmp_path: Path):
    db_path = tmp_path / "auth-otp-test.db"
    engine = create_engine(
        f"sqlite:///{db_path}",
        connect_args={"check_same_thread": False},
    )
    tables = [
        Base.metadata.tables["users"],
        Base.metadata.tables["otp_challenges"],
        Base.metadata.tables["auth_tokens"],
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


def test_request_otp_returns_sign_in_code(client: TestClient) -> None:
    response = client.post("/api/v1/auth/request-otp", json={"phone": "9876543210"})
    assert response.status_code == 200
    payload = response.json()
    assert payload["phone"] == "9876543210"
    assert payload["debug_otp"] is not None
    assert len(payload["debug_otp"]) == 6


def test_debug_otp_verifies_successfully(client: TestClient) -> None:
    phone = "9876543210"
    request_response = client.post("/api/v1/auth/request-otp", json={"phone": phone})
    otp = request_response.json()["debug_otp"]
    verify_response = client.post("/api/v1/auth/verify-otp", json={"phone": phone, "otp": otp})
    assert verify_response.status_code == 200
    body = verify_response.json()
    assert body["access_token"]
    assert body["refresh_token"]
    assert body["user"]["phone"] == phone


def test_phone_normalization_accepts_plus91_and_ten_digit_verify(client: TestClient) -> None:
    request_response = client.post("/api/v1/auth/request-otp", json={"phone": "+91 98765 43210"})
    assert request_response.status_code == 200
    otp = request_response.json()["debug_otp"]
    normalized_phone = request_response.json()["phone"]
    assert normalized_phone == "9876543210"

    verify_response = client.post(
        "/api/v1/auth/verify-otp",
        json={"phone": "9876543210", "otp": otp},
    )
    assert verify_response.status_code == 200


def test_incorrect_otp_is_rejected(client: TestClient) -> None:
    phone = "9123456789"
    client.post("/api/v1/auth/request-otp", json={"phone": phone})
    verify_response = client.post("/api/v1/auth/verify-otp", json={"phone": phone, "otp": "000000"})
    assert verify_response.status_code == 401
    assert verify_response.json()["detail"] == "OTP invalid"


def test_expired_otp_is_rejected(client: TestClient, db_session) -> None:
    phone = "9988776655"
    expired = datetime.now(timezone.utc) - timedelta(minutes=1)
    db_session.add(
        OTPChallenge(
            phone=phone,
            otp_hash=hash_otp("123456"),
            expires_at=expired,
        )
    )
    db_session.commit()

    verify_response = client.post("/api/v1/auth/verify-otp", json={"phone": phone, "otp": "123456"})
    assert verify_response.status_code == 401
    assert verify_response.json()["detail"] == "OTP expired or invalid"


def test_otp_cannot_be_reused_after_successful_verification(client: TestClient) -> None:
    phone = "9111222333"
    request_response = client.post("/api/v1/auth/request-otp", json={"phone": phone})
    otp = request_response.json()["debug_otp"]
    first = client.post("/api/v1/auth/verify-otp", json={"phone": phone, "otp": otp})
    assert first.status_code == 200

    second = client.post("/api/v1/auth/verify-otp", json={"phone": phone, "otp": otp})
    assert second.status_code == 401
    assert second.json()["detail"] == "OTP expired or invalid"


def test_new_request_replaces_previous_otp(client: TestClient) -> None:
    phone = "9000000001"
    first = client.post("/api/v1/auth/request-otp", json={"phone": phone})
    first_otp = first.json()["debug_otp"]
    second = client.post("/api/v1/auth/request-otp", json={"phone": phone})
    second_otp = second.json()["debug_otp"]

    stale = client.post("/api/v1/auth/verify-otp", json={"phone": phone, "otp": first_otp})
    assert stale.status_code == 401
    assert stale.json()["detail"] == "OTP invalid"

    valid = client.post("/api/v1/auth/verify-otp", json={"phone": phone, "otp": second_otp})
    assert valid.status_code == 200




def _sign_in(client: TestClient, phone: str) -> dict[str, str]:
    otp = client.post("/api/v1/auth/request-otp", json={"phone": phone}).json()["debug_otp"]
    verify = client.post("/api/v1/auth/verify-otp", json={"phone": phone, "otp": otp}).json()
    return {"Authorization": f"Bearer {verify['access_token']}"}


def test_update_me_can_change_phone(client: TestClient) -> None:
    headers = _sign_in(client, "9400000001")
    response = client.patch("/api/v1/auth/me", json={"phone": "+91 94000 11122"}, headers=headers)
    assert response.status_code == 200
    assert response.json()["phone"] == "9400011122"

    me = client.get("/api/v1/auth/me", headers=headers)
    assert me.json()["phone"] == "9400011122"


def test_update_me_rejects_phone_owned_by_another_user(client: TestClient) -> None:
    first = _sign_in(client, "9400000002")
    second = _sign_in(client, "9400000003")

    taken = client.patch("/api/v1/auth/me", json={"phone": "9400000003"}, headers=first)
    assert taken.status_code == 409

    ok = client.patch("/api/v1/auth/me", json={"phone": "9400000002"}, headers=second)
    assert ok.status_code == 409


def test_update_me_rejects_invalid_phone(client: TestClient) -> None:
    headers = _sign_in(client, "9400000004")
    response = client.patch("/api/v1/auth/me", json={"phone": "abc"}, headers=headers)
    assert response.status_code == 422
