from __future__ import annotations

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.entities import (
    CreditLoanApplication,
    CropDiagnosisReport,
    DealerProfile,
    FarmerProfile,
)


class DealerProfileRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_by_phone(self, phone: str) -> DealerProfile | None:
        return self.db.scalar(select(DealerProfile).where(DealerProfile.phone == phone))

    def upsert(self, *, phone: str, tier: str, pro_subscribed: bool) -> DealerProfile:
        record = self.get_by_phone(phone)
        if record is None:
            record = DealerProfile(phone=phone, tier=tier, pro_subscribed=pro_subscribed)
            self.db.add(record)
        else:
            record.tier = tier
            record.pro_subscribed = pro_subscribed
        self.db.flush()
        return record


class DiagnosisRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list_for_user(self, user_id: UUID, *, limit: int = 20) -> list[CropDiagnosisReport]:
        return list(
            self.db.scalars(
                select(CropDiagnosisReport)
                .where(CropDiagnosisReport.user_id == user_id)
                .order_by(CropDiagnosisReport.created_at.desc())
                .limit(limit)
            ).all()
        )

    def create(
        self,
        *,
        user_id: UUID,
        farm_id: UUID | None,
        farm_name: str,
        issue: str,
        observation: str,
        analysis: str | None = None,
        recommendations: str | None = None,
        confidence: str | None = None,
        analysis_source: str | None = None,
    ) -> CropDiagnosisReport:
        record = CropDiagnosisReport(
            user_id=user_id,
            farm_id=farm_id,
            farm_name=farm_name,
            issue=issue,
            observation=observation,
            analysis=analysis,
            recommendations=recommendations,
            confidence=confidence,
            analysis_source=analysis_source,
        )
        self.db.add(record)
        self.db.flush()
        return record


class CreditLoanRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_for_user(self, user_id: UUID) -> CreditLoanApplication | None:
        return self.db.scalar(select(CreditLoanApplication).where(CreditLoanApplication.user_id == user_id))

    def upsert(self, *, user_id: UUID, state: dict) -> CreditLoanApplication:
        record = self.get_for_user(user_id)
        if record is None:
            record = CreditLoanApplication(user_id=user_id, state=state)
            self.db.add(record)
        else:
            record.state = state
        self.db.flush()
        return record

    def delete_for_user(self, user_id: UUID) -> None:
        record = self.get_for_user(user_id)
        if record is not None:
            self.db.delete(record)


class FarmerSubscriptionRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_tier(self, user_id: UUID) -> str:
        profile = self.db.scalar(select(FarmerProfile).where(FarmerProfile.user_id == user_id))
        if profile is None:
            return "free"
        return profile.subscription_tier or "free"

    def set_tier(self, user_id: UUID, tier: str) -> str:
        profile = self.db.scalar(select(FarmerProfile).where(FarmerProfile.user_id == user_id))
        if profile is None:
            profile = FarmerProfile(user_id=user_id, subscription_tier=tier)
            self.db.add(profile)
        else:
            profile.subscription_tier = tier
        self.db.flush()
        return tier
