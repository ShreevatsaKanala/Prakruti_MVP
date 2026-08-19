from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import User
from app.models.base import Base
from app.models.entities import AuthToken, OTPChallenge


class AuthRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_user_by_phone(self, phone: str) -> User | None:
        return self.db.scalar(select(User).where(User.phone == phone))

    def get_or_create_user(self, phone: str) -> User:
        user = self.get_user_by_phone(phone)
        if user is not None:
            return user
        user = User(phone=phone, preferred_language="en", role="farmer")
        self.db.add(user)
        self.db.flush()
        return user

    def save_otp_challenge(self, phone: str, otp_hash: str, expires_at: datetime) -> OTPChallenge:
        challenge = OTPChallenge(phone=phone, otp_hash=otp_hash, expires_at=expires_at)
        self.db.add(challenge)
        self.db.flush()
        return challenge

    def invalidate_otp_challenges(self, phone: str) -> None:
        challenges = self.db.scalars(select(OTPChallenge).where(OTPChallenge.phone == phone)).all()
        for challenge in challenges:
            self.db.delete(challenge)

    def get_valid_otp_challenge(self, phone: str) -> OTPChallenge | None:
        challenge = self.db.scalar(
            select(OTPChallenge)
            .where(OTPChallenge.phone == phone)
            .order_by(OTPChallenge.created_at.desc())
        )
        if challenge is None:
            return None
        expires_at = challenge.expires_at
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        if expires_at <= datetime.now(timezone.utc):
            return None
        return challenge

    def get_latest_otp_challenge(self, phone: str) -> OTPChallenge | None:
        return self.db.scalar(
            select(OTPChallenge)
            .where(OTPChallenge.phone == phone)
            .order_by(OTPChallenge.created_at.desc())
        )

    def create_refresh_token(self, user_id: UUID, token: str, expires_at: datetime) -> AuthToken:
        record = AuthToken(user_id=user_id, token=token, expires_at=expires_at)
        self.db.add(record)
        self.db.flush()
        return record

    def revoke_refresh_token(self, token: str) -> None:
        record = self.db.scalar(select(AuthToken).where(AuthToken.token == token))
        if record is not None:
            record.revoked_at = datetime.now(timezone.utc)

    def get_active_refresh_token(self, token: str) -> AuthToken | None:
        return self.db.scalar(
            select(AuthToken).where(AuthToken.token == token, AuthToken.revoked_at.is_(None))
        )

    def get_user_by_id(self, user_id: UUID) -> User | None:
        return self.db.get(User, user_id)
