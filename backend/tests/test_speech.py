from __future__ import annotations

from io import BytesIO
from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.config import settings
from app.core.database import get_db
from app.main import app
from app.models import Base
from tests.sqlite_helpers import create_farmer_profiles_table_sqlite
from tests.test_onboarding import auth_headers, authenticate


@pytest.fixture()
def db_session(tmp_path: Path):
    db_path = tmp_path / "speech-test.db"
    engine = create_engine(f"sqlite:///{db_path}", connect_args={"check_same_thread": False})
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


def test_transcribe_requires_configuration(client: TestClient) -> None:
    auth = authenticate(client, "9100990001")
    headers = auth_headers(str(auth["access_token"]))
    settings.sarvam_api_key = None
    response = client.post(
        "/api/v1/speech/transcribe",
        headers=headers,
        files={"file": ("clip.webm", BytesIO(b"fake-audio"), "audio/webm")},
        data={"language": "kn"},
    )
    assert response.status_code == 503


def test_transcribe_returns_sarvam_transcript(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    auth = authenticate(client, "9100990002")
    headers = auth_headers(str(auth["access_token"]))
    settings.sarvam_api_key = "test-key"

    def fake_post(url, **kwargs):
        assert "speech-to-text" in url
        assert kwargs["headers"]["api-subscription-key"] == "test-key"
        request = httpx.Request("POST", url)
        return httpx.Response(200, json={"transcript": "ಎಲೆ ಹಳದಿಯಾಗಿದೆ", "language_code": "kn-IN"}, request=request)

    monkeypatch.setattr(httpx, "post", fake_post)
    response = client.post(
        "/api/v1/speech/transcribe",
        headers=headers,
        files={"file": ("clip.webm", BytesIO(b"fake-audio"), "audio/webm")},
        data={"language": "kn"},
    )
    assert response.status_code == 200
    assert response.json()["transcript"] == "ಎಲೆ ಹಳದಿಯಾಗಿದೆ"


def test_speak_returns_audio(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    auth = authenticate(client, "9100990003")
    headers = auth_headers(str(auth["access_token"]))
    settings.sarvam_api_key = "test-key"

    def fake_post(url, **kwargs):
        assert "text-to-speech" in url
        request = httpx.Request("POST", url)
        return httpx.Response(200, json={"audios": ["ZmFrZS1hdWRpbw=="]}, request=request)

    monkeypatch.setattr(httpx, "post", fake_post)
    response = client.post(
        "/api/v1/speech/speak",
        headers=headers,
        json={"text": "Namaste", "language": "en"},
    )
    assert response.status_code == 200
    assert response.json()["audio_base64"] == "ZmFrZS1hdWRpbw=="
