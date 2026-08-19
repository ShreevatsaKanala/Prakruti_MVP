from __future__ import annotations

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models.entities import Recommendation


class RecommendationRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def create(
        self,
        *,
        user_id: UUID,
        farm_id: UUID,
        season: str,
        recommendation_version: str,
        confidence,
        reasoning_json: dict[str, object],
        weather_snapshot: dict[str, object] | None = None,
        market_snapshot: dict[str, object] | None = None,
        soil_snapshot: dict[str, object] | None = None,
    ) -> Recommendation:
        record = Recommendation(
            user_id=user_id,
            farm_id=farm_id,
            season=season,
            recommendation_version=recommendation_version,
            confidence=confidence,
            reasoning_json=reasoning_json,
            weather_snapshot=weather_snapshot,
            market_snapshot=market_snapshot,
            soil_snapshot=soil_snapshot,
        )
        self.db.add(record)
        self.db.flush()
        return record

    def list_for_user(self, *, user_id: UUID, limit: int = 10) -> list[Recommendation]:
        statement = (
            select(Recommendation)
            .options(joinedload(Recommendation.farm))
            .where(Recommendation.user_id == user_id)
            .order_by(Recommendation.created_at.desc())
            .limit(limit)
        )
        return list(self.db.scalars(statement).unique().all())

    def get_by_id(self, *, user_id: UUID, recommendation_id: UUID) -> Recommendation | None:
        statement = (
            select(Recommendation)
            .options(joinedload(Recommendation.farm))
            .where(Recommendation.id == recommendation_id, Recommendation.user_id == user_id)
        )
        return self.db.scalar(statement)