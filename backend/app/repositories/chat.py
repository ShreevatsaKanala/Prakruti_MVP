from __future__ import annotations

from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.entities import ChatMessage, Conversation


class ChatHistoryRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list_for_user(self, user_id: UUID, *, limit: int = 50) -> list[Conversation]:
        return list(
            self.db.scalars(
                select(Conversation)
                .where(Conversation.user_id == user_id)
                .order_by(Conversation.updated_at.desc())
                .limit(limit)
            ).all()
        )

    def get_for_user(self, conversation_id: UUID, user_id: UUID) -> Conversation | None:
        return self.db.scalar(
            select(Conversation).where(
                Conversation.id == conversation_id,
                Conversation.user_id == user_id,
            )
        )

    def create(self, *, user_id: UUID, farm_id: UUID | None, title: str) -> Conversation:
        record = Conversation(user_id=user_id, farm_id=farm_id, title=title)
        self.db.add(record)
        self.db.flush()
        return record

    def add_message(self, conversation: Conversation, *, role: str, content: str) -> ChatMessage:
        record = ChatMessage(conversation_id=conversation.id, role=role, content=content)
        conversation.updated_at = func.now()
        self.db.add(record)
        self.db.flush()
        return record

    def messages(self, conversation: Conversation) -> list[ChatMessage]:
        return list(
            self.db.scalars(
                select(ChatMessage)
                .where(ChatMessage.conversation_id == conversation.id)
                .order_by(ChatMessage.created_at.asc())
            ).all()
        )

    def message_count(self, conversation_id: UUID) -> int:
        return int(
            self.db.scalar(
                select(func.count(ChatMessage.id)).where(ChatMessage.conversation_id == conversation_id)
            )
            or 0
        )

    def delete(self, conversation: Conversation) -> None:
        self.db.delete(conversation)