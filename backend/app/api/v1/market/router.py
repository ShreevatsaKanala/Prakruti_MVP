from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.schemas.intelligence import MarketIntelligenceResponse, MarketOverviewResponse
from app.services.intelligence_location import resolve_user_location
from app.services.market import MarketService

router = APIRouter()


@router.get("/health")
def market_status() -> dict[str, str]:
    return {"message": "market module active"}


DEFAULT_OVERVIEW_CROPS = [
    "ragi",
    "tomato",
    "onion",
    "potato",
    "maize",
    "groundnut",
    "chilli",
    "cotton",
    "sunflower",
    "jowar",
    "paddy",
    "turmeric",
    "tur",
    "soybean",
]


@router.get("/overview", status_code=status.HTTP_200_OK, response_model=MarketOverviewResponse)
def market_overview(
    farm_id: UUID | None = Query(default=None),
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MarketOverviewResponse:
    location = resolve_user_location(db, user[0], farm_id)
    service = MarketService(db)
    return service.get_overview(district=location.district, crops=DEFAULT_OVERVIEW_CROPS)


@router.get("/intelligence", status_code=status.HTTP_200_OK, response_model=MarketIntelligenceResponse)
def market_intelligence(
    crop: str = Query(..., min_length=1, max_length=100),
    farm_id: UUID | None = Query(default=None),
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MarketIntelligenceResponse:
    location = resolve_user_location(db, user[0], farm_id)
    service = MarketService(db)
    return service.get_intelligence(
        district=location.district,
        crop=crop.strip().lower(),
        farm_latitude=location.latitude,
        farm_longitude=location.longitude,
    )
