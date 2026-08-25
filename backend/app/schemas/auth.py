from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field


class OTPRequest(BaseModel):
    phone: str = Field(..., min_length=7, max_length=20)


class OTPVerifyRequest(BaseModel):
    phone: str = Field(..., min_length=7, max_length=20)
    otp: str = Field(..., min_length=6, max_length=6)


class RefreshTokenRequest(BaseModel):
    refresh_token: str = Field(..., min_length=1)


class LogoutRequest(BaseModel):
    refresh_token: str | None = Field(default=None, min_length=1)


class MessageResponse(BaseModel):
    message: str


class OTPResponse(MessageResponse):
    phone: str
    debug_otp: str | None = None


class UserResponse(BaseModel):
    id: str
    phone: str | None = None
    email: str | None = None
    full_name: str | None = None
    preferred_language: str
    role: str
    profile_photo: str | None = None
    onboarding_completed: bool = False


class UserUpdateRequest(BaseModel):
    full_name: str | None = Field(default=None, min_length=1, max_length=255)
    preferred_language: str | None = Field(default=None, pattern="^(en|kn)$")
    phone: str | None = Field(default=None, min_length=7, max_length=20)


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse
