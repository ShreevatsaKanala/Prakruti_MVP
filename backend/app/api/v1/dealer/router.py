from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.schemas.persistence import (
    CreditLoanResponse,
    CreditLoanUpsertRequest,
    DealerSubscriptionResponse,
    DealerSubscriptionUpdateRequest,
    DiagnosisReportCreateRequest,
    DiagnosisReportResponse,
    FarmerSubscriptionResponse,
)
from app.services.persistence import (
    CreditLoanService,
    DealerSubscriptionService,
    DiagnosisService,
    FarmerSubscriptionService,
)

router = APIRouter()


@router.get("/subscription", status_code=status.HTTP_200_OK, response_model=DealerSubscriptionResponse)
def get_dealer_subscription(
    phone: str = Query(min_length=8, max_length=20),
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> DealerSubscriptionResponse:
    return DealerSubscriptionService(db).get(phone)


@router.put("/subscription", status_code=status.HTTP_200_OK, response_model=DealerSubscriptionResponse)
def update_dealer_subscription(
    payload: DealerSubscriptionUpdateRequest,
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> DealerSubscriptionResponse:
    return DealerSubscriptionService(db).update(payload)
