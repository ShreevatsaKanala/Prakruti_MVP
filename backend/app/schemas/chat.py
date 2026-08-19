from __future__ import annotations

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


class ChatResponse(BaseModel):
    text: str
    source: str = Field(description="llm or template")
