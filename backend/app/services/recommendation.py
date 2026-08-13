from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories.farms import FarmRepository
from app.repositories.recommendation import RecommendationRepository
from app.schemas.recommendation import CropRecommendationItem, FarmSnapshot, RecommendationResponse


RULE_VERSION = "rule-based-mvp-v1"
ENGINE_TYPE = "rule-based-mvp"


@dataclass(frozen=True)
class CropProfile:
    name: str
    preferred_soils: frozenset[str]
    water_need: str
    profit_band: str
    large_area_bonus: int = 0
    small_area_bonus: int = 0


CROP_PROFILES: tuple[CropProfile, ...] = (
    CropProfile("paddy", frozenset({"clay", "silty clay", "alluvial", "loam"}), "high", "medium", large_area_bonus=6),
    CropProfile("maize", frozenset({"loam", "alluvial", "black", "red"}), "medium", "medium", large_area_bonus=4),
    CropProfile("cotton", frozenset({"black", "red", "loam"}), "medium", "high", large_area_bonus=5),
    CropProfile("groundnut", frozenset({"sandy", "red", "loam", "black"}), "low", "high", small_area_bonus=3),
    CropProfile("millet", frozenset({"sandy", "red", "loam"}), "low", "medium", small_area_bonus=4),
    CropProfile("pulses", frozenset({"red", "loam", "black", "sandy"}), "low", "medium", small_area_bonus=3),
    CropProfile("vegetables", frozenset({"loam", "alluvial", "sandy"}), "medium", "high", small_area_bonus=5),
)


class RecommendationService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.farm_repo = FarmRepository(db)
        self.repo = RecommendationRepository(db)

    def generate_recommendation(self, *, user_id: UUID, farm_id: UUID) -> RecommendationResponse:
        farm = self.farm_repo.get_by_id(farm_id=farm_id, user_id=user_id)
        if farm is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Farm not found")

        farm_snapshot = self._build_farm_snapshot(farm)
        structured_result, confidence = self._build_structured_result(farm_snapshot, farm)
        record = self.repo.create(
            user_id=user_id,
            farm_id=farm.id,
            season="current",
            recommendation_version=RULE_VERSION,
            confidence=confidence,
            reasoning_json=structured_result,
            soil_snapshot={
                "soil_type": farm.soil_type,
                "water_source": farm.water_source,
                "irrigation": farm.irrigation,
            },
        )
        self.db.commit()
        self.db.refresh(record)
        return self._record_to_response(record)

    def list_recommendations(self, *, user_id: UUID, limit: int = 10) -> list[RecommendationResponse]:
        records = self.repo.list_for_user(user_id=user_id, limit=limit)
        return [self._record_to_response(record) for record in records]

    def get_recommendation(self, *, user_id: UUID, recommendation_id: UUID) -> RecommendationResponse:
        record = self.repo.get_by_id(user_id=user_id, recommendation_id=recommendation_id)
        if record is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recommendation not found")
        return self._record_to_response(record)

    def _build_farm_snapshot(self, farm) -> FarmSnapshot:
        return FarmSnapshot(
            id=str(farm.id),
            farm_name=farm.farm_name,
            district=farm.district,
            taluk=farm.taluk,
            village=farm.village,
            latitude=farm.latitude,
            longitude=farm.longitude,
            area=farm.area,
            unit=farm.unit,
            soil_type=farm.soil_type,
            water_source=farm.water_source,
            irrigation=farm.irrigation,
        )

    def _build_structured_result(self, farm_snapshot: FarmSnapshot, farm) -> tuple[dict[str, object], Decimal]:
        scored_crops = [self._score_crop(profile, farm) for profile in CROP_PROFILES]
        scored_crops.sort(key=lambda item: (-item["score"], item["crop_name"]))

        top_three = scored_crops[:3]
        alternatives = [item["crop_name"] for item in scored_crops[3:6]]
        confidence = self._confidence_from_scores(top_three)

        payload = {
            "engine_type": ENGINE_TYPE,
            "rule_version": RULE_VERSION,
            "confidence": str(confidence),
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "farm": farm_snapshot.model_dump(mode="json"),
            "top_crops": [
                {
                    "rank": index + 1,
                    "crop_name": item["crop_name"],
                    "score": item["score"],
                    "profit_estimate_band": item["profit_estimate_band"],
                    "weather_risk": item["weather_risk"],
                    "explanation": item["explanation"],
                }
                for index, item in enumerate(top_three)
            ],
            "alternatives": alternatives,
            "notes": "Rule-based MVP recommendation using farm profile only. Not ML-based.",
        }
        return payload, confidence

    def _record_to_response(self, record) -> RecommendationResponse:
        payload = dict(record.reasoning_json or {})
        farm_payload = payload.get("farm")
        if not isinstance(farm_payload, dict):
            farm_payload = self._build_farm_snapshot(record.farm).model_dump(mode="json")

        return RecommendationResponse(
            recommendation_id=str(record.id),
            farm=FarmSnapshot.model_validate(farm_payload),
            engine_type=str(payload.get("engine_type") or ENGINE_TYPE),
            rule_version=str(payload.get("rule_version") or record.recommendation_version),
            confidence=record.confidence if record.confidence is not None else Decimal(str(payload.get("confidence", "0.00"))),
            generated_at=record.created_at,
            top_crops=[
                CropRecommendationItem.model_validate(item)
                for item in (payload.get("top_crops") or [])
            ],
            alternatives=list(payload.get("alternatives") or []),
            notes=str(payload.get("notes") or "Rule-based MVP recommendation using farm profile only. Not ML-based."),
        )

    def _score_crop(self, profile: CropProfile, farm) -> dict[str, object]:
        score = 40
        soil = self._normalize(farm.soil_type)
        irrigation = self._normalize(farm.irrigation)
        water_source = self._normalize(farm.water_source)
        area = farm.area

        if soil and soil in profile.preferred_soils:
            score += 25
        elif soil:
            score -= 5

        if irrigation in {"drip", "sprinkler"}:
            score += 10 if profile.water_need != "high" else 4
        elif irrigation in {"canal", "flood", "surface"}:
            score += 10 if profile.water_need == "high" else 2
        elif irrigation:
            score += 3

        if water_source in {"canal", "tank", "river", "borewell", "well"}:
            score += 8 if profile.water_need == "high" else 4
        elif water_source:
            score += 2

        if area is not None:
            if area >= 5 and profile.large_area_bonus:
                score += profile.large_area_bonus
            if area < 3 and profile.small_area_bonus:
                score += profile.small_area_bonus

        score = max(0, min(100, score))
        weather_risk = self._weather_risk(profile, irrigation, water_source)
        profit_band = profile.profit_band

        explanation_parts = [
            f"{profile.name.title()} scores well for this farm profile",
        ]
        if soil:
            explanation_parts.append(f"because the farm soil is {soil}")
        if irrigation:
            explanation_parts.append(f"and irrigation is {irrigation}")
        if water_source:
            explanation_parts.append(f"with water source {water_source}")
        explanation_parts.append("in a deterministic rule-based MVP model")

        return {
            "crop_name": profile.name,
            "score": score,
            "profit_estimate_band": profit_band,
            "weather_risk": weather_risk,
            "explanation": "; ".join(explanation_parts),
        }

    def _weather_risk(self, profile: CropProfile, irrigation: str | None, water_source: str | None) -> str:
        if profile.water_need == "high" and irrigation not in {"drip", "sprinkler", "flood"} and water_source not in {
            "canal",
            "tank",
            "river",
            "borewell",
            "well",
        }:
            return "high"
        if profile.water_need == "medium" and irrigation not in {"drip", "sprinkler", "flood"} and not water_source:
            return "medium"
        return "low"

    def _confidence_from_scores(self, top_three: list[dict[str, object]]) -> Decimal:
        if not top_three:
            return Decimal("0.00")
        average_score = sum(int(item["score"]) for item in top_three) / len(top_three)
        confidence = Decimal(str(average_score / 100)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        return confidence

    def _normalize(self, value: object) -> str | None:
        if value is None:
            return None
        text = str(value).strip().lower()
        return text or None