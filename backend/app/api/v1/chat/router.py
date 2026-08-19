from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_optional_user
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.assistant import AssistantService

router = APIRouter()


@router.get("/health")
def chat_status() -> dict[str, str]:
    return {"message": "chat module active"}


@router.post("/assistant", status_code=status.HTTP_200_OK, response_model=ChatResponse)
def assistant_chat(
    payload: ChatRequest,
    user: tuple[UUID, str] | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> ChatResponse:
    service = AssistantService(db)
    user_id = user[0] if user is not None else None
    return service.chat(
        message=payload.message,
        farm_id=payload.farm_id,
        user_id=user_id,
        language=payload.language,
        history=payload.history,
    )
