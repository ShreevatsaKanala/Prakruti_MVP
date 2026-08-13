from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.schemas.recommendation import RecommendationRequest, RecommendationResponse
from app.services.recommendation import RecommendationService

router = APIRouter()


@router.get("/health")
def recommendation_status() -> dict[str, str]:
    return {"message": "recommendation module active"}


@router.post("", status_code=status.HTTP_200_OK, response_model=RecommendationResponse)
def create_recommendation(
    payload: RecommendationRequest,
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> RecommendationResponse:
    service = RecommendationService(db)
    return service.generate_recommendation(user_id=user[0], farm_id=payload.farm_id)
