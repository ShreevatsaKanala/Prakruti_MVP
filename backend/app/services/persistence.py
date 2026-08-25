from __future__ import annotations

from datetime import datetime
from uuid import UUID

from sqlalchemy.orm import Session

from app.repositories.persistence import (
    CreditLoanRepository,
    DealerProfileRepository,
    DiagnosisRepository,
    FarmerSubscriptionRepository,
)
from app.schemas.persistence import (
    CreditLoanResponse,
    CreditLoanStatePayload,
    CreditLoanUpsertRequest,
    DealerSubscriptionResponse,
    DealerSubscriptionUpdateRequest,
    DiagnosisReportCreateRequest,
    DiagnosisReportResponse,
    FarmerSubscriptionResponse,
)
from app.services.llm import run_completion


class DealerSubscriptionService:
    def __init__(self, db: Session) -> None:
        self.repo = DealerProfileRepository(db)
        self.db = db

    def get(self, phone: str) -> DealerSubscriptionResponse:
        record = self.repo.get_by_phone(phone)
        if record is None:
            return DealerSubscriptionResponse(phone=phone, tier="bronze", pro_subscribed=False)
        return DealerSubscriptionResponse(
            phone=record.phone,
            tier=record.tier,
            pro_subscribed=record.pro_subscribed,
        )

    def update(self, payload: DealerSubscriptionUpdateRequest) -> DealerSubscriptionResponse:
        tier = payload.tier or ("gold" if payload.pro_subscribed else "bronze")
        record = self.repo.upsert(phone=payload.phone, tier=tier, pro_subscribed=payload.pro_subscribed)
        self.db.commit()
        return DealerSubscriptionResponse(
            phone=record.phone,
            tier=record.tier,
            pro_subscribed=record.pro_subscribed,
        )


class DiagnosisService:
    def __init__(self, db: Session) -> None:
        self.repo = DiagnosisRepository(db)
        self.db = db

    def list_reports(self, user_id: UUID) -> list[DiagnosisReportResponse]:
        return [self._to_response(record) for record in self.repo.list_for_user(user_id)]

    def create_report(self, user_id: UUID, payload: DiagnosisReportCreateRequest) -> DiagnosisReportResponse:
        analysis, recommendations, confidence = self._analyze(payload)
        record = self.repo.create(
            user_id=user_id,
            farm_id=payload.farm_id,
            farm_name=payload.farm_name,
            issue=payload.issue,
            observation=payload.observation,
            analysis=analysis,
            recommendations=recommendations,
            confidence=confidence,
            analysis_source="llm" if analysis else "rule-based",
        )
        self.db.commit()
        return self._to_response(record)

    def _analyze(self, payload: DiagnosisReportCreateRequest) -> tuple[str | None, str | None, str | None]:
        if not payload.issue or not payload.observation:
            return None, None, None
        system = (
            "You are Prakruti's crop-disease diagnostician for Indian farmers. "
            "Analyze the farmer's issue and observation, then produce a structured diagnosis.\n\n"
            "Format your response EXACTLY as:\n\n"
            "DIAGNOSIS\n"
            "Primary suspected issue: [specific problem, NOT generic 'stress']\n"
            "Confidence: [High/Medium/Low]\n\n"
            "POSSIBLE CAUSES (ranked by likelihood):\n"
            "1. Most likely — [cause] — [brief evidence from the observation]\n"
            "2. Possible — [cause] — [brief evidence]\n"
            "3. Less likely — [cause] — [brief evidence]\n"
            "(Include only as many as supported by evidence. Skip speculative causes.)\n\n"
            "WHAT TO CHECK\n"
            "- [Specific thing to look for in the field]\n"
            "- [Another check]\n"
            "- [Another check]\n\n"
            "ACTION NOW\n"
            "- [Immediate step the farmer can take today]\n"
            "- [Follow-up step if needed]\n\n"
            "URGENCY: [LOW / MEDIUM / HIGH]\n\n"
            "WHEN TO ESCALATE\n"
            "- [Condition under which to contact an agronomist]\n\n"
            "RULES:\n"
            "- Be SPECIFIC to the described symptoms. Do NOT default to 'possible stress'.\n"
            "- Only mention causes that match the actual symptoms described.\n"
            "- If the observation mentions specific visual symptoms (yellowing, spots, wilting, "
            "insects, mold, etc.), name the likely disease or pest.\n"
            "- Do NOT recommend pesticides/fertilizers with unjustified certainty. "
            "Use conditional language ('if confirmed, consider...') when uncertain.\n"
            "- Do not mention being an AI, demo, or prototype.\n"
            "- Keep total response under 250 words."
        )
        user = (
            f"FARM: {payload.farm_name}\n"
            f"ISSUE REPORTED: {payload.issue[:400]}\n"
            f"FARMER'S OBSERVATION: {payload.observation[:4000]}"
        )
        text = run_completion(system=system, user=user, temperature=0.3, max_tokens=600)
        if not text:
            return None, None, None
        return text, None, None

    @staticmethod
    def _to_response(record) -> DiagnosisReportResponse:
        created = record.created_at
        created_at = created.isoformat() if isinstance(created, datetime) else str(created)
        return DiagnosisReportResponse(
            id=record.id,
            farm_id=record.farm_id,
            farm_name=record.farm_name,
            issue=record.issue,
            observation=record.observation,
            created_at=created_at,
            analysis=record.analysis,
            recommendations=record.recommendations,
            confidence=record.confidence,
            analysis_source=record.analysis_source,
        )


class CreditLoanService:
    def __init__(self, db: Session) -> None:
        self.repo = CreditLoanRepository(db)
        self.db = db

    def get_loan(self, user_id: UUID) -> CreditLoanResponse:
        record = self.repo.get_for_user(user_id)
        if record is None:
            return CreditLoanResponse(loan=None)
        return CreditLoanResponse(loan=CreditLoanStatePayload.model_validate(record.state))

    def upsert_loan(self, user_id: UUID, payload: CreditLoanUpsertRequest) -> CreditLoanResponse:
        if payload.loan is None:
            self.repo.delete_for_user(user_id)
            self.db.commit()
            return CreditLoanResponse(loan=None)
        state = payload.loan.model_dump()
        self.repo.upsert(user_id=user_id, state=state)
        self.db.commit()
        return CreditLoanResponse(loan=payload.loan)


class FarmerSubscriptionService:
    def __init__(self, db: Session) -> None:
        self.repo = FarmerSubscriptionRepository(db)
        self.db = db

    def get(self, user_id: UUID) -> FarmerSubscriptionResponse:
        return FarmerSubscriptionResponse(tier=self.repo.get_tier(user_id))

    def update(self, user_id: UUID, tier: str) -> FarmerSubscriptionResponse:
        normalized = "pro" if tier == "pro" else "free"
        self.repo.set_tier(user_id, normalized)
        self.db.commit()
        return FarmerSubscriptionResponse(tier=normalized)
