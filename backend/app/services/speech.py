from __future__ import annotations

import logging

import httpx
from fastapi import HTTPException, status, UploadFile

from app.core.config import settings

logger = logging.getLogger(__name__)

SARVAM_STT_URL = "https://api.sarvam.ai/speech-to-text"
SARVAM_TTS_URL = "https://api.sarvam.ai/text-to-speech"
TTS_CHAR_LIMIT = 2400


def language_code(language: str | None) -> str:
    if language and language.lower().startswith("kn"):
        return "kn-IN"
    return "en-IN"


def require_sarvam_key() -> str:
    key = (settings.sarvam_api_key or "").strip()
    if not key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Voice service is not configured.",
        )
    return key


def transcribe_audio(file: UploadFile, language: str | None) -> dict[str, str | None]:
    key = require_sarvam_key()
    filename = file.filename or "speech.webm"
    content_type = file.content_type or "application/octet-stream"
    payload = file.file.read()
    if not payload:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Empty audio file.")

    try:
        response = httpx.post(
            SARVAM_STT_URL,
            headers={"api-subscription-key": key},
            files={"file": (filename, payload, content_type)},
            data={
                "model": "saarika:v2.5",
                "language_code": language_code(language),
            },
            timeout=settings.provider_http_timeout_seconds + 20,
        )
    except httpx.HTTPError as exc:
        logger.warning("Sarvam STT request failed: %s", exc)
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Voice transcription failed.") from exc

    if response.status_code != 200:
        logger.warning("Sarvam STT failed: %s %s", response.status_code, response.text[:200])
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Voice transcription failed.")

    body = response.json()
    transcript = body.get("transcript")
    if not isinstance(transcript, str) or not transcript.strip():
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="No transcript returned.")
    detected = body.get("language_code")
    return {
        "transcript": transcript.strip(),
        "language_code": detected if isinstance(detected, str) else language_code(language),
    }


def synthesize_speech(text: str, language: str | None) -> dict[str, object]:
    key = require_sarvam_key()
    cleaned = text.strip()
    if not cleaned:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Text is required.")
    chunk = cleaned[:TTS_CHAR_LIMIT]
    code = language_code(language)
    try:
        response = httpx.post(
            SARVAM_TTS_URL,
            headers={"api-subscription-key": key, "Content-Type": "application/json"},
            json={
                "text": chunk,
                "target_language_code": code,
                "model": "bulbul:v2",
                "speaker": "meera",
                "pace": 1.0,
            },
            timeout=settings.provider_http_timeout_seconds + 20,
        )
    except httpx.HTTPError as exc:
        logger.warning("Sarvam TTS request failed: %s", exc)
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Voice playback failed.") from exc

    if response.status_code != 200:
        logger.warning("Sarvam TTS failed: %s %s", response.status_code, response.text[:200])
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Voice playback failed.")

    body = response.json()
    audios = body.get("audios")
    audio = None
    if isinstance(audios, list) and audios:
        audio = audios[0]
    elif isinstance(body.get("audio"), str):
        audio = body["audio"]
    if not isinstance(audio, str) or not audio:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="No audio returned.")
    return {"audio_base64": audio, "mime_type": "audio/wav"}
