from __future__ import annotations

from fastapi import APIRouter, Depends, File, Form, UploadFile, status
from pydantic import BaseModel, Field

from app.core.dependencies import get_current_user
from app.services.speech import synthesize_speech, transcribe_audio

router = APIRouter()


class SpeakRequest(BaseModel):
    text: str = Field(min_length=1, max_length=2500)
    language: str = Field(default="en", pattern="^(en|kn)(-[A-Z]{2})?$")


class TranscribeResponse(BaseModel):
    transcript: str
    language_code: str | None = None


class SpeakResponse(BaseModel):
    audio_base64: str
    mime_type: str = "audio/wav"


@router.post("/transcribe", status_code=status.HTTP_200_OK, response_model=TranscribeResponse)
def transcribe(
    file: UploadFile = File(...),
    language: str = Form(default="en"),
    _user: tuple = Depends(get_current_user),
) -> TranscribeResponse:
    result = transcribe_audio(file, language)
    return TranscribeResponse(transcript=result["transcript"], language_code=result.get("language_code"))


@router.post("/speak", status_code=status.HTTP_200_OK, response_model=SpeakResponse)
def speak(
    payload: SpeakRequest,
    _user: tuple = Depends(get_current_user),
) -> SpeakResponse:
    result = synthesize_speech(payload.text, payload.language)
    return SpeakResponse(audio_base64=str(result["audio_base64"]), mime_type=str(result["mime_type"]))
