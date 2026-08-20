from __future__ import annotations

from uuid import UUID

from pydantic import BaseModel, Field


class DealerSubscriptionResponse(BaseModel):
    phone: str
    tier: str
    pro_subscribed: bool


class DealerSubscriptionUpdateRequest(BaseModel):
    phone: str = Field(min_length=8, max_length=20)
    pro_subscribed: bool
    tier: str | None = None


class DiagnosisReportResponse(BaseModel):
    id: UUID
    farm_name: str
    issue: str
    observation: str
    created_at: str
    farm_id: UUID | None = None
    analysis: str | None = None
    recommendations: str | None = None
    confidence: str | None = None
    analysis_source: str | None = None


class DiagnosisReportCreateRequest(BaseModel):
    farm_name: str = Field(min_length=1, max_length=255)
    issue: str = Field(min_length=1, max_length=500)
    observation: str = Field(min_length=1, max_length=5000)
    farm_id: UUID | None = None


class CreditLoanStatePayload(BaseModel):
    """Mirrors frontend CreditLoanState (camelCase keys in JSON)."""

    model_config = {"extra": "allow"}

    id: str
    crop: str
    quantityQuintals: float
    mandiPricePerQuintal: float
    loanAmount: float
    ratePercent: float
    enwrNumber: str
    status: str
    disbursedAt: str | None = None
    partnerBank: str


class CreditLoanResponse(BaseModel):
    loan: CreditLoanStatePayload | None


class CreditLoanUpsertRequest(BaseModel):
    loan: CreditLoanStatePayload | None = None


class FarmerSubscriptionResponse(BaseModel):
    tier: str
