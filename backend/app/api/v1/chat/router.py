from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, get_optional_user
from app.schemas.chat import (
    ChatMessageItem,
    ChatRequest,
    ChatResponse,
    ConversationCreateRequest,
    ConversationSummary,
)
from app.services.assistant import AssistantService
from app.services.chat_history import ChatHistoryService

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
        conversation_id=payload.conversation_id,
    )


@router.get("/conversations", response_model=list[ConversationSummary])
def list_conversations(
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[ConversationSummary]:
    return ChatHistoryService(db).list(user_id=user[0])


@router.post("/conversations", status_code=status.HTTP_201_CREATED, response_model=ConversationSummary)
def create_conversation(
    payload: ConversationCreateRequest,
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ConversationSummary:
    return ChatHistoryService(db).create(user_id=user[0], payload=payload)


@router.get("/conversations/{conversation_id}/messages", response_model=list[ChatMessageItem])
def conversation_messages(
    conversation_id: UUID,
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[ChatMessageItem]:
    return ChatHistoryService(db).messages(user_id=user[0], conversation_id=conversation_id)


@router.delete("/conversations/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_conversation(
    conversation_id: UUID,
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    ChatHistoryService(db).delete(user_id=user[0], conversation_id=conversation_id)