from __future__ import annotations

from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, Field


class ChatTurn(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=4000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    farm_id: UUID | None = None
    language: str = Field(default="en", pattern="^(en|kn)$")
    history: list[ChatTurn] = Field(default_factory=list, max_length=16)
    conversation_id: UUID | None = None


class ChatResponse(BaseModel):
    text: str
    source: str = Field(description="llm or template")
    conversation_id: UUID | None = None
    conversation_title: str | None = None


class ConversationCreateRequest(BaseModel):
    farm_id: UUID | None = None
    title: str | None = Field(default=None, min_length=1, max_length=120)


class ConversationSummary(BaseModel):
    id: UUID
    title: str
    farm_id: UUID | None = None
    created_at: datetime
    updated_at: datetime
    message_count: int = 0


class ChatMessageItem(BaseModel):
    id: UUID
    role: Literal["user", "assistant"]
    content: str
    created_at: datetime
