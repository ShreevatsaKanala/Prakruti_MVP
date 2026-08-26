from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation
import logging
from typing import Any
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.entities import FarmAlert, SatelliteObservation
from app.providers.copernicus import field_ndvi
from app.repositories.farms import FarmRepository
from app.schemas.intelligence import MarketIntelligenceResponse, WeatherForecastDay, WeatherIntelligenceResponse
from app.services.market import MarketService
from app.services.weather import WeatherService

logger = logging.getLogger(__name__)

_NDVI_LABELS = {
    "Vigorous": ("green", "Crop canopy is dense and healthy."),
    "Moderate": ("blue", "Vegetation is present but may need attention."),
    "Sparse": ("orange", "Vegetation is thin — monitor closely."),
    "Bare / stressed": ("red", "Very little green cover detected."),
}

_HEALTH_WEIGHTS = {"ndvi": 0.35, "weather": 0.30, "crop_condition": 0.20, "market": 0.15}


def _safe_decimal(value: object) -> Decimal | None:
    if value is None:
        return None
    try:
        return Decimal(str(value))
    except (InvalidOperation, ValueError, TypeError):
        return None


@dataclass(frozen=True)
class TwinSatellite:
    ndvi: float | None
    ndwi: float | None
    label: str | None
    available: bool
    source: str
    observation_date: str | None
    history: list[dict[str, object]]
    disclaimer: str


@dataclass(frozen=True)
class TwinWeather:
    available: bool
    source: str
    temperature: Decimal | None
    humidity: Decimal | None
    rainfall_mm: Decimal | None
    wind_speed: Decimal | None
    rain_probability: Decimal | None
    soil_moisture: Decimal | None
    et0_mm: Decimal | None
    vpd: Decimal | None
    trend: str
    interpretation: str
    spraying_window: str | None
    forecast: list[WeatherForecastDay]


@dataclass(frozen=True)
class TwinMarket:
    available: bool
    source: str
    crop: str | None
    mandi: str | None
    current_price: Decimal | None
    min_price: Decimal | None
    max_price: Decimal | None
    msp: Decimal | None
    price_vs_msp: str
    trend_7d: str
    trend_indicator: str
    quote_status: str
    summary: str


@dataclass(frozen=True)
class TwinHealth:
    score: int | None
    label: str
    summary: str
    factors: dict[str, object]


@dataclass(frozen=True)
class TwinAlert:
    alert_type: str
    severity: str
    title: str
    message: str
    created_at: str


@dataclass(frozen=True)
class DigitalTwinResponse:
    farm_id: str
    farm_name: str
    district: str | None
    taluk: str | None
    village: str | None
    latitude: float | None
    longitude: float | None
    area: float | None
    unit: str | None
    soil_type: str | None
    water_source: str | None
    irrigation: str | None
    current_crop: str | None
    crop_age: str | None
    crop_condition: str | None
    satellite: TwinSatellite
    weather: TwinWeather
    market: TwinMarket
    health: TwinHealth
    alerts: list[TwinAlert]


class DigitalTwinService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.farm_repo = FarmRepository(db)

    def get_twin(self, *, user_id: UUID, farm_id: UUID) -> DigitalTwinResponse:
        farm = self.farm_repo.get_by_id(farm_id=farm_id, user_id=user_id)
        if farm is None:
            from fastapi import HTTPException
            raise HTTPException(status_code=404, detail="Farm not found")

        lat = float(farm.latitude) if farm.latitude is not None else None
        lon = float(farm.longitude) if farm.longitude is not None else None

        season_crop = farm.season_crop
        current_crop = season_crop.crop if season_crop else None
        crop_age = season_crop.crop_age_band if season_crop else None
        crop_condition = season_crop.crop_condition if season_crop else None

        with ThreadPoolExecutor(max_workers=3) as pool:
            satellite_future = pool.submit(self._get_satellite, farm_id, lat, lon)
            weather_future = pool.submit(self._get_weather, farm.district, farm.taluk, lat, lon)
            market_future = pool.submit(self._get_market, current_crop, farm.district)
            satellite = satellite_future.result()
            weather = weather_future.result()
            market = market_future.result()
        health = self._compute_health(satellite, weather, market, crop_condition)
        alerts = self._get_alerts(farm_id, satellite, weather, market, health)

        return DigitalTwinResponse(
            farm_id=str(farm.id),
            farm_name=farm.farm_name,
            district=farm.district,
            taluk=farm.taluk,
            village=farm.village,
            latitude=lat,
            longitude=lon,
            area=float(farm.area) if farm.area is not None else None,
            unit=farm.unit,
            soil_type=farm.soil_type,
            water_source=farm.water_source,
            irrigation=farm.irrigation,
            current_crop=current_crop,
            crop_age=crop_age,
            crop_condition=crop_condition,
            satellite=satellite,
            weather=weather,
            market=market,
            health=health,
            alerts=alerts,
        )

    def _get_satellite(self, farm_id: UUID, lat: float | None, lon: float | None) -> TwinSatellite:
        if lat is None or lon is None:
            return TwinSatellite(
                ndvi=None, ndwi=None, label=None, available=False,
                source="unavailable", observation_date=None, history=[],
                disclaimer="Farm coordinates are required for satellite observations.",
            )

        cached = (
            self.db.query(SatelliteObservation)
            .filter(SatelliteObservation.farm_id == farm_id)
            .order_by(SatelliteObservation.observation_date.desc())
            .first()
        )

        if cached is not None:
            age_hours = (datetime.now(timezone.utc) - cached.observation_date.replace(tzinfo=timezone.utc)).total_seconds() / 3600
            if age_hours < 48:
                history = self._ndvi_history(farm_id)
                return TwinSatellite(
                    ndvi=float(cached.ndvi) if cached.ndvi is not None else None,
                    ndwi=float(cached.ndwi) if cached.ndwi is not None else None,
                    label=cached.label,
                    available=cached.ndvi is not None,
                    source=cached.source,
                    observation_date=cached.observation_date.isoformat(),
                    history=history,
                    disclaimer="Satellite-derived vegetation index, not a pest or disease diagnosis.",
                )

        try:
            result = field_ndvi(lat, lon)
        except Exception:
            logger.exception("Copernicus NDVI fetch failed for farm %s", farm_id)
            result = {"available": False, "source": "copernicus", "error": "provider-error"}

        ndvi_val = _safe_decimal(result.get("ndvi"))
        label = result.get("label")
        obs_date = datetime.now(timezone.utc)

        if result.get("available") and ndvi_val is not None:
            obs = SatelliteObservation(
                farm_id=farm_id,
                latitude=Decimal(str(lat)),
                longitude=Decimal(str(lon)),
                ndvi=ndvi_val,
                label=str(label) if label else None,
                observation_date=obs_date,
                source=result.get("source", "copernicus-sentinel2"),
            )
            self.db.add(obs)
            self.db.commit()

        history = self._ndvi_history(farm_id)

        return TwinSatellite(
            ndvi=float(ndvi_val) if ndvi_val is not None else None,
            ndwi=None,
            label=str(label) if label else None,
            available=result.get("available", False),
            source=result.get("source", "copernicus"),
            observation_date=obs_date.isoformat(),
            history=history,
            disclaimer=result.get("disclaimer", "Satellite-derived vegetation index, not a pest or disease diagnosis."),
        )

    def _ndvi_history(self, farm_id: UUID) -> list[dict[str, object]]:
        rows = (
            self.db.query(SatelliteObservation)
            .filter(SatelliteObservation.farm_id == farm_id, SatelliteObservation.ndvi.isnot(None))
            .order_by(SatelliteObservation.observation_date.desc())
            .limit(10)
            .all()
        )
        return [
            {
                "date": r.observation_date.strftime("%Y-%m-%d"),
                "ndvi": float(r.ndvi) if r.ndvi is not None else None,
                "label": r.label,
            }
            for r in rows
        ]

    def _get_weather(
        self, district: str | None, taluk: str | None, lat: float | None, lon: float | None,
    ) -> TwinWeather:
        try:
            svc = WeatherService(self.db)
            intel = svc.get_intelligence(
                district=district, taluk=taluk, latitude=lat, longitude=lon,
            )
        except Exception:
            logger.exception("Weather fetch failed for twin")
            return TwinWeather(
                available=False, source="unavailable",
                temperature=None, humidity=None, rainfall_mm=None, wind_speed=None,
                rain_probability=None, soil_moisture=None, et0_mm=None, vpd=None,
                trend="", interpretation="", spraying_window=None, forecast=[],
            )

        return TwinWeather(
            available=intel.available,
            source=intel.source,
            temperature=intel.temperature,
            humidity=intel.humidity,
            rainfall_mm=intel.rainfall_mm,
            wind_speed=intel.wind_speed,
            rain_probability=intel.rain_probability,
            soil_moisture=intel.soil_moisture,
            et0_mm=intel.et0_mm,
            vpd=intel.vpd,
            trend=intel.trend,
            interpretation=intel.interpretation,
            spraying_window=intel.spraying_window,
            forecast=intel.forecast,
        )

    def _get_market(self, crop: str | None, district: str | None) -> TwinMarket:
        if not crop or not district:
            return TwinMarket(
                available=False, source="unavailable", crop=crop, mandi=None,
                current_price=None, min_price=None, max_price=None, msp=None,
                price_vs_msp="", trend_7d="", trend_indicator="flat",
                quote_status="no_report", summary="No crop or district information available.",
            )

        try:
            svc = MarketService(self.db)
            intel = svc.get_intelligence(crop=crop, district=district)
        except Exception:
            logger.exception("Market fetch failed for twin crop=%s district=%s", crop, district)
            return TwinMarket(
                available=False, source="unavailable", crop=crop, mandi=None,
                current_price=None, min_price=None, max_price=None, msp=None,
                price_vs_msp="", trend_7d="", trend_indicator="flat",
                quote_status="no_report", summary="Market data could not be loaded.",
            )

        return TwinMarket(
            available=intel.available,
            source=intel.source,
            crop=intel.crop,
            mandi=intel.mandi,
            current_price=intel.current_price,
            min_price=intel.min_price,
            max_price=intel.max_price,
            msp=intel.msp,
            price_vs_msp=intel.price_vs_msp,
            trend_7d=intel.trend_7d,
            trend_indicator=intel.trend_indicator,
            quote_status=intel.quote_status,
            summary=intel.summary,
        )

    def _compute_health(
        self,
        satellite: TwinSatellite,
        weather: TwinWeather,
        market: TwinMarket,
        crop_condition: str | None,
    ) -> TwinHealth:
        factors: dict[str, object] = {}
        scores: list[tuple[float, float]] = []

        if satellite.available and satellite.ndvi is not None:
            ndvi_score = min(100, max(0, satellite.ndvi * 125))
            scores.append((_HEALTH_WEIGHTS["ndvi"], ndvi_score))
            factors["ndvi"] = {"value": satellite.ndvi, "label": satellite.label, "score": round(ndvi_score)}
        else:
            factors["ndvi"] = {"available": False}

        if weather.available and weather.temperature is not None:
            temp = float(weather.temperature)
            if 20 <= temp <= 35:
                weather_score = 90
            elif 15 <= temp <= 40:
                weather_score = 70
            else:
                weather_score = 40
            if weather.rainfall_mm is not None and float(weather.rainfall_mm) > 50:
                weather_score = max(0, weather_score - 20)
            scores.append((_HEALTH_WEIGHTS["weather"], weather_score))
            factors["weather"] = {"temperature": temp, "score": weather_score}
        else:
            factors["weather"] = {"available": False}

        if crop_condition:
            cond_map = {"healthy": 90, "good": 80, "moderate": 60, "poor": 40, "critical": 20}
            cond_score = cond_map.get(crop_condition.lower(), 50)
            scores.append((_HEALTH_WEIGHTS["crop_condition"], cond_score))
            factors["crop_condition"] = {"value": crop_condition, "score": cond_score}
        else:
            factors["crop_condition"] = {"available": False}

        if market.available and market.current_price is not None:
            market_score = 80 if market.quote_status == "live" else 60
            if market.msp is not None and market.current_price >= market.msp:
                market_score = min(100, market_score + 10)
            scores.append((_HEALTH_WEIGHTS["market"], market_score))
            factors["market"] = {"price": float(market.current_price), "score": market_score}
        else:
            factors["market"] = {"available": False}

        if not scores:
            return TwinHealth(score=None, label="Insufficient data",
                              summary="Not enough data available to compute farm health.", factors=factors)

        total_weight = sum(w for w, _ in scores)
        weighted_sum = sum(w * s for w, s in scores)
        score = round(weighted_sum / total_weight)

        if score >= 80:
            label = "Good"
            summary = "Farm indicators are within healthy ranges."
        elif score >= 60:
            label = "Fair"
            summary = "Some areas need attention. Monitor closely."
        elif score >= 40:
            label = "Needs attention"
            summary = "Multiple indicators are below optimal levels."
        else:
            label = "Critical"
            summary = "Farm health is significantly compromised."

        return TwinHealth(score=score, label=label, summary=summary, factors=factors)

    def _get_alerts(
        self,
        farm_id: UUID,
        satellite: TwinSatellite,
        weather: TwinWeather,
        market: TwinMarket,
        health: TwinHealth,
    ) -> list[TwinAlert]:
        alert_specs: list[dict[str, object]] = []

        if satellite.available and satellite.ndvi is not None and satellite.ndvi < 0.3:
            alert_specs.append({
                "alert_type": "vegetation_decline",
                "severity": "warning" if satellite.ndvi < 0.2 else "info",
                "title": "Low vegetation index detected",
                "message": f"NDVI is {satellite.ndvi:.2f} ({satellite.label}). Vegetation cover is thin.",
            })

        if weather.available:
            if weather.temperature is not None and float(weather.temperature) > 40:
                alert_specs.append({
                    "alert_type": "heat_risk",
                    "severity": "warning",
                    "title": "High temperature alert",
                    "message": f"Temperature is {weather.temperature}°C. Consider irrigation and shade measures.",
                })
            if weather.rainfall_mm is not None and float(weather.rainfall_mm) > 60:
                alert_specs.append({
                    "alert_type": "rainfall_risk",
                    "severity": "info",
                    "title": "Heavy rainfall recorded",
                    "message": f"Rainfall of {weather.rainfall_mm}mm recorded. Monitor drainage.",
                })

        if market.available and market.current_price is not None and market.msp is not None:
            if market.current_price < market.msp:
                pct = round((1 - float(market.current_price) / float(market.msp)) * 100)
                alert_specs.append({
                    "alert_type": "market_risk",
                    "severity": "info",
                    "title": f"{market.crop} price below MSP",
                    "message": f"Current price Rs {market.current_price} is {pct}% below MSP of Rs {market.msp}.",
                })

        if health.score is not None and health.score < 50:
            alert_specs.append({
                "alert_type": "health_warning",
                "severity": "warning",
                "title": "Farm health below threshold",
                "message": f"Health score is {health.score}/100 ({health.label}). Review factors for improvement.",
            })

        now = datetime.now(timezone.utc)
        existing = (
            self.db.query(FarmAlert)
            .filter(FarmAlert.farm_id == farm_id, FarmAlert.acknowledged_at.is_(None))
            .all()
        )
        existing_keys = {(a.alert_type, a.title) for a in existing}

        new_alerts = []
        for spec in alert_specs:
            key = (spec["alert_type"], spec["title"])
            if key not in existing_keys:
                alert = FarmAlert(
                    farm_id=farm_id,
                    alert_type=str(spec["alert_type"]),
                    severity=str(spec["severity"]),
                    title=str(spec["title"]),
                    message=str(spec["message"]),
                    data_json=None,
                )
                self.db.add(alert)
                new_alerts.append(alert)
        if new_alerts:
            self.db.commit()

        combined = existing + new_alerts
        combined.sort(key=lambda a: a.created_at or now, reverse=True)
        combined = combined[:10]
        return [
            TwinAlert(
                alert_type=a.alert_type,
                severity=a.severity,
                title=a.title,
                message=a.message,
                created_at=a.created_at.isoformat() if a.created_at else "",
            )
            for a in combined
        ]
