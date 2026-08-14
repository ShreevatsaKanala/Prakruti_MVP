from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_auth_service, get_current_user
from app.schemas.auth import (
    LogoutRequest,
    OTPRequest,
    OTPResponse,
    OTPVerifyRequest,
    RefreshTokenRequest,
    TokenResponse,
    UserResponse,
    UserUpdateRequest,
)
from app.services.auth import AuthService

router = APIRouter()


@router.post(
    "/request-otp",
    status_code=status.HTTP_200_OK,
    response_model=OTPResponse,
)
def request_otp(
    payload: OTPRequest,
    db: Session = Depends(get_db),
) -> OTPResponse:
    service = AuthService(db)
    return service.request_otp(payload.phone)


@router.post("/verify-otp", status_code=status.HTTP_200_OK, response_model=TokenResponse)
def verify_otp(payload: OTPVerifyRequest, db: Session = Depends(get_db)) -> TokenResponse:
    service = AuthService(db)
    return service.verify_otp(payload.phone, payload.otp)


@router.post("/refresh", status_code=status.HTTP_200_OK, response_model=TokenResponse)
def refresh(payload: RefreshTokenRequest, db: Session = Depends(get_db)) -> TokenResponse:
    service = AuthService(db)
    return service.refresh(payload.refresh_token)


@router.post("/logout", status_code=status.HTTP_200_OK, response_model=dict)
def logout(payload: LogoutRequest, db: Session = Depends(get_db)) -> dict[str, str]:
    service = AuthService(db)
    return service.logout(payload.refresh_token)


@router.get("/me", status_code=status.HTTP_200_OK, response_model=UserResponse)
def get_me(
    user: tuple[UUID, str] = Depends(get_current_user),
    service: AuthService = Depends(get_auth_service),
) -> UserResponse:
    return service.get_me(user[0])


@router.patch("/me", status_code=status.HTTP_200_OK, response_model=UserResponse)
def update_me(
    payload: UserUpdateRequest,
    user: tuple[UUID, str] = Depends(get_current_user),
    service: AuthService = Depends(get_auth_service),
) -> UserResponse:
    return service.update_me(user[0], payload)
