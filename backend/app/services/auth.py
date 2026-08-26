from __future__ import annotations

from datetime import datetime, timedelta, timezone
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import create_access_token, create_refresh_token, generate_otp, hash_otp, verify_otp_hash
from app.repositories.auth import AuthRepository
from app.repositories.onboarding import OnboardingRepository
from app.schemas.auth import OTPResponse, TokenResponse, UserResponse, UserUpdateRequest
from app.models.entities import User
from app.utils.phone import normalize_phone


class AuthService:
    def __init__(self, db: Session) -> None:
        self.repo = AuthRepository(db)
        self.onboarding_repo = OnboardingRepository(db)
        self.db = db

    def _user_response(self, user: User) -> UserResponse:
        onboarding_completed = False
        try:
            profile = self.onboarding_repo.get_profile(user.id)
            onboarding_completed = profile is not None and profile.onboarding_completed_at is not None
        except SQLAlchemyError:
            self.db.rollback()

        return UserResponse(
            id=str(user.id),
            phone=user.phone,
            email=user.email,
            full_name=user.full_name,
            preferred_language=user.preferred_language,
            role=user.role,
            profile_photo=user.profile_photo,
            onboarding_completed=onboarding_completed,
        )

    @staticmethod
    def _ensure_utc(dt: datetime) -> datetime:
        if dt.tzinfo is None:
            return dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc)

    def request_otp(self, phone: str) -> OTPResponse:
        normalized_phone = normalize_phone(phone)
        if not normalized_phone or len(normalized_phone) < 7:
            raise HTTPException(status_code=400, detail="phone is invalid")
        otp = generate_otp()
        otp_hash = hash_otp(otp)
        expires_at = datetime.now(timezone.utc) + timedelta(minutes=10)
        self.repo.invalidate_otp_challenges(normalized_phone)
        self.repo.save_otp_challenge(normalized_phone, otp_hash, expires_at)
        self.db.commit()
        from app.core.config import settings
        debug_otp = otp if settings.environment != "production" else None
        return OTPResponse(message="OTP generated", phone=normalized_phone, debug_otp=debug_otp)

    def verify_otp(self, phone: str, otp: str) -> TokenResponse:
        normalized_phone = normalize_phone(phone)
        if not normalized_phone or len(normalized_phone) < 7:
            raise HTTPException(status_code=400, detail="phone is invalid")

        challenge = self.repo.get_valid_otp_challenge(normalized_phone)
        if challenge is None:
            raise HTTPException(status_code=401, detail="OTP expired or invalid")
        if not verify_otp_hash(otp, challenge.otp_hash):
            raise HTTPException(status_code=401, detail="OTP invalid")

        user = self.repo.get_or_create_user(normalized_phone)
        user_response = self._user_response(user)
        challenge.expires_at = datetime.now(timezone.utc)
        access_token = create_access_token(str(user.id))
        refresh_token = create_refresh_token(str(user.id))
        expires_at = datetime.now(timezone.utc) + timedelta(days=7)
        self.repo.create_refresh_token(user.id, refresh_token, expires_at)
        self.db.commit()

        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            user=user_response,
        )

    def refresh(self, refresh_token: str) -> TokenResponse:
        token_record = self.repo.get_active_refresh_token(refresh_token)
        if token_record is None or self._ensure_utc(token_record.expires_at) < datetime.now(timezone.utc):
            raise HTTPException(status_code=401, detail="invalid refresh token")
        user = self.repo.get_user_by_id(token_record.user_id)
        if user is None:
            raise HTTPException(status_code=404, detail="user not found")
        access_token = create_access_token(str(user.id))
        new_refresh_token = create_refresh_token(str(user.id))
        token_record.token = new_refresh_token
        token_record.expires_at = datetime.now(timezone.utc) + timedelta(days=7)
        self.db.commit()
        return TokenResponse(
            access_token=access_token,
            refresh_token=new_refresh_token,
            user=self._user_response(user),
        )

    def logout(self, refresh_token: str | None) -> dict[str, str]:
        if refresh_token:
            self.repo.revoke_refresh_token(refresh_token)
            self.db.commit()
        return {"message": "logged out"}

    def get_me(self, user_id: UUID) -> UserResponse:
        user = self.repo.get_user_by_id(user_id)
        if user is None:
            raise HTTPException(status_code=404, detail="user not found")
        return self._user_response(user)

    def update_me(self, user_id: UUID, payload: UserUpdateRequest) -> UserResponse:
        user = self.repo.get_user_by_id(user_id)
        if user is None:
            raise HTTPException(status_code=404, detail="user not found")
        if payload.full_name is not None:
            user.full_name = payload.full_name.strip()
        if payload.preferred_language is not None:
            user.preferred_language = payload.preferred_language
        if payload.phone is not None:
            normalized_phone = normalize_phone(payload.phone)
            if not normalized_phone or len(normalized_phone) < 7:
                raise HTTPException(status_code=422, detail="Enter a valid phone number.")
            existing = self.repo.get_user_by_phone(normalized_phone)
            if existing is not None and existing.id != user.id:
                raise HTTPException(status_code=409, detail="This phone number is already registered.")
            user.phone = normalized_phone
        self.db.commit()
        return self._user_response(user)
