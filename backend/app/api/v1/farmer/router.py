from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, Depends, File, UploadFile, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.schemas.persistence import (
    CreditLoanResponse,
    CreditLoanUpsertRequest,
    DiagnosisReportCreateRequest,
    DiagnosisReportResponse,
    FarmerSubscriptionResponse,
)
from app.services.persistence import CreditLoanService, DiagnosisService, FarmerSubscriptionService

router = APIRouter()


@router.get("/diagnosis", status_code=status.HTTP_200_OK, response_model=list[DiagnosisReportResponse])
def list_diagnosis_reports(
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[DiagnosisReportResponse]:
    return DiagnosisService(db).list_reports(user[0])


@router.post("/diagnosis", status_code=status.HTTP_201_CREATED, response_model=DiagnosisReportResponse)
def create_diagnosis_report(
    payload: DiagnosisReportCreateRequest,
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> DiagnosisReportResponse:
    return DiagnosisService(db).create_report(user[0], payload)


@router.post("/diagnosis/identify", status_code=status.HTTP_200_OK)
async def identify_diagnosis_photo(
    file: UploadFile = File(...),
    _user: tuple[UUID, str] = Depends(get_current_user),
) -> dict[str, object]:
    from app.providers.plantnet import identify_plant

    data = await file.read()
    if len(data) < 200:
        return {"available": False, "source": "plantnet", "error": "empty-image"}
    return identify_plant(data, filename=file.filename or "leaf.jpg", content_type=file.content_type or "image/jpeg")


@router.get("/credit-loan", status_code=status.HTTP_200_OK, response_model=CreditLoanResponse)
def get_credit_loan(
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CreditLoanResponse:
    return CreditLoanService(db).get_loan(user[0])


@router.put("/credit-loan", status_code=status.HTTP_200_OK, response_model=CreditLoanResponse)
def upsert_credit_loan(
    payload: CreditLoanUpsertRequest,
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CreditLoanResponse:
    return CreditLoanService(db).upsert_loan(user[0], payload)


@router.get("/subscription", status_code=status.HTTP_200_OK, response_model=FarmerSubscriptionResponse)
def get_farmer_subscription(
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> FarmerSubscriptionResponse:
    return FarmerSubscriptionService(db).get(user[0])
