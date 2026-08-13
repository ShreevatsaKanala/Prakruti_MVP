from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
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


@router.get("/history", status_code=status.HTTP_200_OK, response_model=list[RecommendationResponse])
def recommendation_history(
    user: tuple[UUID, str] = Depends(get_current_user),
    limit: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(get_db),
) -> list[RecommendationResponse]:
    service = RecommendationService(db)
    return service.list_recommendations(user_id=user[0], limit=limit)


@router.get("/{recommendation_id}", status_code=status.HTTP_200_OK, response_model=RecommendationResponse)
def get_recommendation(
    recommendation_id: UUID,
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> RecommendationResponse:
    service = RecommendationService(db)
    return service.get_recommendation(user_id=user[0], recommendation_id=recommendation_id)
