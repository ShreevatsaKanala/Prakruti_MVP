from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.core.config import settings
from app.providers.geocoding import resolve_coordinates
from app.providers.nasa_power import NasaPowerProvider
from app.providers.openmeteo import OpenMeteoWeatherProvider
from app.schemas.intelligence import WeatherIntelligenceResponse
from app.services.intelligence_location import resolve_user_location
from app.services.weather import WeatherService

router = APIRouter()


@router.get("/health")
def weather_status() -> dict[str, str]:
    return {"message": "weather module active"}


@router.get("/intelligence", status_code=status.HTTP_200_OK, response_model=WeatherIntelligenceResponse)
def weather_intelligence(
    farm_id: UUID | None = Query(default=None),
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> WeatherIntelligenceResponse:
    location = resolve_user_location(db, user[0], farm_id)
    service = WeatherService(db)
    return service.get_intelligence(
        district=location.district,
        taluk=location.taluk,
        village=location.village,
        latitude=location.latitude,
        longitude=location.longitude,
    )


def _coords(location) -> tuple[float, float] | None:
    if location.latitude is not None and location.longitude is not None:
        try:
            return float(location.latitude), float(location.longitude)
        except (TypeError, ValueError):
            pass
    if settings.weather_provider.lower() in {"mock", "noop", "off"}:
        return None
    return resolve_coordinates(
        district=location.district,
        taluk=location.taluk,
        village=location.village,
        latitude=location.latitude,
        longitude=location.longitude,
    )


@router.get("/historical")
def weather_historical(
    farm_id: UUID | None = Query(default=None),
    days: int = Query(default=30, ge=7, le=365),
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    from datetime import date, timedelta

    location = resolve_user_location(db, user[0], farm_id)
    coords = _coords(location)
    if coords is None:
        return {"available": False, "source": "open-meteo-archive"}
    end = date.today() - timedelta(days=2)
    start = end - timedelta(days=days - 1)
    try:
        return OpenMeteoWeatherProvider().get_historical(
            latitude=coords[0], longitude=coords[1], start=start, end=end
        )
    except Exception:
        return {"available": False, "source": "open-meteo-archive"}


@router.get("/historical-forecast")
def weather_historical_forecast(
    farm_id: UUID | None = Query(default=None),
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    location = resolve_user_location(db, user[0], farm_id)
    coords = _coords(location)
    if coords is None:
        return {"available": False, "source": "open-meteo-previous-runs"}
    try:
        return OpenMeteoWeatherProvider().get_historical_forecast(latitude=coords[0], longitude=coords[1])
    except Exception:
        return {"available": False, "source": "open-meteo-previous-runs"}


@router.get("/ensemble")
def weather_ensemble(
    farm_id: UUID | None = Query(default=None),
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    location = resolve_user_location(db, user[0], farm_id)
    coords = _coords(location)
    if coords is None:
        return {"available": False, "source": "open-meteo-ensemble"}
    try:
        return OpenMeteoWeatherProvider().get_ensemble(latitude=coords[0], longitude=coords[1])
    except Exception:
        return {"available": False, "source": "open-meteo-ensemble"}


@router.get("/nasa-power")
def weather_nasa_power(
    farm_id: UUID | None = Query(default=None),
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    from datetime import date, timedelta

    location = resolve_user_location(db, user[0], farm_id)
    coords = _coords(location)
    if coords is None:
        return {"available": False, "source": "nasa-power"}
    end = date.today() - timedelta(days=2)
    start = end - timedelta(days=29)
    try:
        return NasaPowerProvider().get_daily(latitude=coords[0], longitude=coords[1], start=start, end=end)
    except Exception:
        return {"available": False, "source": "nasa-power"}


@router.get("/air-quality")
def weather_air_quality(
    farm_id: UUID | None = Query(default=None),
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    from app.providers.openaq import get_aqi

    location = resolve_user_location(db, user[0], farm_id)
    coords = _coords(location)
    if coords is None:
        return {"available": False, "source": "openaq"}
    return get_aqi(coords[0], coords[1])


@router.get("/flood")
def weather_flood(
    farm_id: UUID | None = Query(default=None),
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    from app.providers.openaq import get_flood_risk

    location = resolve_user_location(db, user[0], farm_id)
    coords = _coords(location)
    if coords is None:
        return {"available": False, "source": "open-meteo-flood"}
    return get_flood_risk(coords[0], coords[1])


@router.get("/ndvi")
def weather_ndvi(
    farm_id: UUID | None = Query(default=None),
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    from app.providers.copernicus import field_ndvi

    location = resolve_user_location(db, user[0], farm_id)
    coords = _coords(location)
    if coords is None:
        return {"available": False, "source": "copernicus"}
    return field_ndvi(coords[0], coords[1])
