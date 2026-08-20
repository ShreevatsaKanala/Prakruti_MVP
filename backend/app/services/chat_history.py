from __future__ import annotations

from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.entities import Conversation
from app.repositories.chat import ChatHistoryRepository
from app.schemas.chat import ChatMessageItem, ConversationCreateRequest, ConversationSummary


class ChatHistoryService:
    def __init__(self, db: Session) -> None:
        self.repo = ChatHistoryRepository(db)
        self.db = db

    def list(self, user_id: UUID) -> list[ConversationSummary]:
        return [self._summary(conversation) for conversation in self.repo.list_for_user(user_id)]

    def create(self, user_id: UUID, payload: ConversationCreateRequest) -> ConversationSummary:
        title = (payload.title or "").strip() or "New conversation"
        conversation = self.repo.create(user_id=user_id, farm_id=payload.farm_id, title=title)
        self.db.commit()
        return self._summary(conversation)

    def messages(self, user_id: UUID, conversation_id: UUID) -> list[ChatMessageItem]:
        conversation = self._owned(user_id, conversation_id)
        return [self._message_item(message) for message in self.repo.messages(conversation)]

    def delete(self, user_id: UUID, conversation_id: UUID) -> None:
        conversation = self._owned(user_id, conversation_id)
        self.repo.delete(conversation)
        self.db.commit()

    def _owned(self, user_id: UUID, conversation_id: UUID) -> Conversation:
        conversation = self.repo.get_for_user(conversation_id=conversation_id, user_id=user_id)
        if conversation is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")
        return conversation

    def _summary(self, conversation: Conversation) -> ConversationSummary:
        return ConversationSummary(
            id=conversation.id,
            title=conversation.title or "Conversation",
            farm_id=conversation.farm_id,
            created_at=conversation.created_at,
            updated_at=conversation.updated_at,
            message_count=self.repo.message_count(conversation.id),
        )

    @staticmethod
    def _message_item(message) -> ChatMessageItem:
        role = "user" if message.role == "user" else "assistant"
        return ChatMessageItem(
            id=message.id,
            role=role,
            content=message.content,
            created_at=message.created_at,
        )