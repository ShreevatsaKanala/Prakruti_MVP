from __future__ import annotations

import logging
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError, OperationalError
from sqlalchemy.orm import Session

from app.models.entities import ChatMessage, Conversation
from app.schemas.chat import ChatMessageItem, ConversationCreateRequest, ConversationSummary

logger = logging.getLogger(__name__)


class ChatHistoryService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def _safe_commit(self) -> None:
        try:
            self.db.commit()
        except (IntegrityError, OperationalError):
            self.db.rollback()
            logger.exception("Chat history commit failed")
            raise HTTPException(status_code=500, detail="Failed to save changes.") from None

    def list(self, user_id: UUID) -> list[ConversationSummary]:
        conversations = list(
            self.db.scalars(
                select(Conversation)
                .where(Conversation.user_id == user_id)
                .order_by(Conversation.updated_at.desc())
                .limit(50)
            ).all()
        )
        if not conversations:
            return []

        conv_ids = [c.id for c in conversations]
        count_rows = self.db.execute(
            select(ChatMessage.conversation_id, func.count(ChatMessage.id))
            .where(ChatMessage.conversation_id.in_(conv_ids))
            .group_by(ChatMessage.conversation_id)
        ).all()
        count_map = {row[0]: row[1] for row in count_rows}

        return [
            ConversationSummary(
                id=c.id,
                title=c.title or "Conversation",
                farm_id=c.farm_id,
                created_at=c.created_at,
                updated_at=c.updated_at,
                message_count=count_map.get(c.id, 0),
            )
            for c in conversations
        ]

    def create(self, user_id: UUID, payload: ConversationCreateRequest) -> ConversationSummary:
        title = (payload.title or "").strip() or "New conversation"
        record = Conversation(user_id=user_id, farm_id=payload.farm_id, title=title)
        self.db.add(record)
        self.db.flush()
        self._safe_commit()
        return ConversationSummary(
            id=record.id,
            title=record.title,
            farm_id=record.farm_id,
            created_at=record.created_at,
            updated_at=record.updated_at,
            message_count=0,
        )

    def messages(self, user_id: UUID, conversation_id: UUID) -> list[ChatMessageItem]:
        conversation = self._owned(user_id, conversation_id)
        messages = list(
            self.db.scalars(
                select(ChatMessage)
                .where(ChatMessage.conversation_id == conversation.id)
                .order_by(ChatMessage.created_at.asc())
            ).all()
        )
        return [
            ChatMessageItem(
                id=m.id,
                role="user" if m.role == "user" else "assistant",
                content=m.content,
                created_at=m.created_at,
            )
            for m in messages
        ]

    def delete(self, user_id: UUID, conversation_id: UUID) -> None:
        conversation = self._owned(user_id, conversation_id)
        self.db.delete(conversation)
        self._safe_commit()

    def _owned(self, user_id: UUID, conversation_id: UUID) -> Conversation:
        record = self.db.scalar(
            select(Conversation).where(
                Conversation.id == conversation_id,
                Conversation.user_id == user_id,
            )
        )
        if record is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")
        return record
