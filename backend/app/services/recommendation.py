from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from datetime import datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories.farms import FarmRepository
from app.providers.msp_reference import MSP_SEASON_LABEL
from app.repositories.recommendation import RecommendationRepository
from app.schemas.recommendation import (
    CropRecommendationItem,
    FarmSnapshot,
    MarketContext,
    RecommendationResponse,
    WeatherContext,
)
from app.services.llm import run_completion
from app.services.market import MarketService
from app.services.weather import WeatherService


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
    CropProfile("banana", frozenset({"loam", "alluvial", "red"}), "high", "high", large_area_bonus=5),
    CropProfile("sugarcane", frozenset({"loam", "alluvial", "black"}), "high", "high", large_area_bonus=6),
    CropProfile("ragi", frozenset({"red", "loam", "sandy"}), "low", "medium", small_area_bonus=4),
    CropProfile("coffee", frozenset({"red", "loam", "black"}), "medium", "high", large_area_bonus=3),
    CropProfile("tomato", frozenset({"loam", "alluvial", "sandy"}), "medium", "high", small_area_bonus=3),
    CropProfile("onion", frozenset({"loam", "red", "sandy"}), "medium", "medium", small_area_bonus=3),
    CropProfile("chilli", frozenset({"red", "loam", "black"}), "medium", "high", small_area_bonus=3),
    CropProfile("turmeric", frozenset({"loam", "red", "alluvial"}), "medium", "high", small_area_bonus=3),
    CropProfile("sunflower", frozenset({"red", "loam", "sandy"}), "low", "medium", small_area_bonus=3),
    CropProfile("soybean", frozenset({"black", "loam", "red"}), "medium", "medium", small_area_bonus=3),
)


class RecommendationService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.farm_repo = FarmRepository(db)
        self.repo = RecommendationRepository(db)
        self.weather_service = WeatherService(db)
        self.market_service = MarketService(db)

    def generate_recommendation(self, *, user_id: UUID, farm_id: UUID) -> RecommendationResponse:
        import time
        t0 = time.time()

        farm = self.farm_repo.get_by_id(farm_id=farm_id, user_id=user_id)
        if farm is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Farm not found")

        farm_snapshot = self._build_farm_snapshot(farm)
        crop_names = [profile.name for profile in CROP_PROFILES]

        # Run weather, market, AND LLM enrichment all in parallel
        with ThreadPoolExecutor(max_workers=4) as pool:
            weather_future = pool.submit(
                self.weather_service.build_context,
                district=farm.district,
                taluk=farm.taluk,
                latitude=farm.latitude,
                longitude=farm.longitude,
            )
            market_future = pool.submit(
                self.market_service.build_context,
                district=farm.district,
                crop_names=crop_names,
            )
            weather_context = weather_future.result()
            market_context = market_future.result()

            t_data = time.time()
            structured_result, confidence = self._build_structured_result(
                farm_snapshot, farm, weather_context, market_context,
            )

            # Start LLM enrichment in parallel — don't wait for it unless it finishes in time
            llm_future = pool.submit(
                self._llm_enrich,
                farm_snapshot, weather_context, market_context, structured_result,
            )
            llm_fields = {}
            try:
                llm_fields = llm_future.result(timeout=12)
            except Exception:
                llm_fields = {}
                # Cancel the future to stop the underlying HTTP request
                llm_future.cancel()

        t_llm = time.time()
        if llm_fields:
            structured_result["llm"] = llm_fields
        record = self.repo.create(
            user_id=user_id,
            farm_id=farm.id,
            season=self._season_from_weather(weather_context),
            recommendation_version=RULE_VERSION,
            confidence=confidence,
            reasoning_json=structured_result,
            weather_snapshot=weather_context.snapshot,
            market_snapshot=market_context.snapshot,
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
        records = self.repo.list_for_user(user_id=user_id, limit=max(limit * 8, 40))
        seen: set[str] = set()
        unique: list[RecommendationResponse] = []
        for record in records:
            response = self._record_to_response(record)
            crops = tuple(item.crop_name.lower() for item in response.top_crops)
            key = f"{response.farm.id}|{'|'.join(crops)}"
            if key in seen:
                continue
            seen.add(key)
            unique.append(response)
            if len(unique) >= limit:
                break
        return unique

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

    def _build_structured_result(
        self,
        farm_snapshot: FarmSnapshot,
        farm,
        weather_context: WeatherContext,
        market_context: MarketContext,
    ) -> tuple[dict[str, object], Decimal]:
        scored_crops = [self._score_crop(profile, farm, weather_context, market_context) for profile in CROP_PROFILES]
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
            "weather": weather_context.model_dump(mode="json"),
            "market": market_context.model_dump(mode="json"),
            "top_crops": [
                {
                    "rank": index + 1,
                    "crop_name": item["crop_name"],
                    "score": item["score"],
                    "profit_estimate_band": item["profit_estimate_band"],
                    "weather_risk": item["weather_risk"],
                    "market_risk": item["market_risk"],
                    "explanation": item["explanation"],
                    "weather_factors": item.get("weather_factors"),
                    "market_factors": item.get("market_factors"),
                }
                for index, item in enumerate(top_three)
            ],
            "alternatives": alternatives,
            "notes": self._notes_from_context(weather_context, market_context),
        }
        return payload, confidence

    def _record_to_response(self, record) -> RecommendationResponse:
        payload = dict(record.reasoning_json or {})
        farm_payload = payload.get("farm")
        if not isinstance(farm_payload, dict):
            farm_payload = self._build_farm_snapshot(record.farm).model_dump(mode="json")

        weather_payload = payload.get("weather")
        if not isinstance(weather_payload, dict):
            weather_payload = {
                "available": record.weather_snapshot is not None,
                "stale": False,
                "risk": "unavailable" if record.weather_snapshot is None else "low",
                "summary": "Weather data unavailable for this recommendation." if record.weather_snapshot is None else "Weather data persisted with this recommendation.",
                "snapshot": record.weather_snapshot,
            }

        market_payload = payload.get("market")
        if not isinstance(market_payload, dict):
            market_payload = {
                "available": record.market_snapshot is not None,
                "stale": False,
                "risk": "unavailable" if record.market_snapshot is None else "mixed",
                "summary": "Market data unavailable for this recommendation." if record.market_snapshot is None else "Market data persisted with this recommendation.",
                "snapshot": record.market_snapshot,
            }

        return RecommendationResponse(
            recommendation_id=str(record.id),
            farm=FarmSnapshot.model_validate(farm_payload),
            engine_type=str(payload.get("engine_type") or ENGINE_TYPE),
            rule_version=str(payload.get("rule_version") or record.recommendation_version),
            confidence=record.confidence if record.confidence is not None else Decimal(str(payload.get("confidence", "0.00"))),
            recommendation_strength=record.confidence if record.confidence is not None else Decimal(str(payload.get("confidence", "0.00"))),
            generated_at=record.created_at,
            top_crops=[
                CropRecommendationItem.model_validate(item)
                for item in (payload.get("top_crops") or [])
            ],
            alternatives=list(payload.get("alternatives") or []),
            notes=str(payload.get("notes") or "Rule-based recommendation using farm profile. Not ML-based."),
            weather=WeatherContext.model_validate(weather_payload),
            market=MarketContext.model_validate(market_payload),
            llm_summary=self._llm_summary(payload),
        )

    def _llm_summary(self, payload: dict[str, object]) -> str | None:
        llm = payload.get("llm")
        if isinstance(llm, dict):
            summary = llm.get("summary")
            if isinstance(summary, str) and summary.strip():
                return summary.strip()
        return None

    def _llm_enrich(
        self,
        farm_snapshot: FarmSnapshot,
        weather_context: WeatherContext,
        market_context: MarketContext,
        structured_result: dict[str, object],
    ) -> dict[str, object]:
        top = structured_result.get("top_crops")
        if not isinstance(top, list) or not top:
            return {}
        crop_lines: list[str] = []
        for item in top[:3]:
            if isinstance(item, dict):
                crop_lines.append(
                    f"- {item.get('crop_name')} (score {item.get('score')}): {item.get('explanation')}"
                )
        if not crop_lines:
            return {}
        farm = farm_snapshot.model_dump(mode="json")
        weather_summary = weather_context.summary if weather_context.available else "Weather data unavailable."
        market_summary = market_context.summary if market_context.available else "Market data unavailable."

        weather_snapshot = {}
        if weather_context.snapshot and isinstance(weather_context.snapshot, dict):
            weather_snapshot = weather_context.snapshot

        market_snapshot = {}
        if market_context.snapshot and isinstance(market_context.snapshot, dict):
            market_snapshot = market_context.snapshot

        temp = weather_snapshot.get("temperature") or weather_snapshot.get("temp")
        rainfall = weather_snapshot.get("rainfall") or weather_snapshot.get("rain")
        humidity = weather_snapshot.get("humidity")

        market_prices = []
        if isinstance(market_snapshot, dict):
            for crop_name, record in market_snapshot.items():
                if isinstance(record, dict):
                    price = record.get("price") or record.get("modal_price")
                    msp = record.get("msp")
                    if price:
                        market_prices.append(f"  {crop_name}: ₹{price}/q" + (f" (MSP ₹{msp})" if msp else ""))

        system = (
            "You are Prakruti's crop-advisory engine for Indian farmers. "
            "Produce a concise, DATA-DRIVEN recommendation summary for one farmer, "
            "in plain English, under 200 words.\n\n"
            "Structure your response as:\n"
            "1. TOP RECOMMENDATION: The single best crop to plant and why (2-3 sentences).\n"
            "2. KEY FACTORS: Bullet the 3-4 most important reasons (soil fit, water needs, "
            "weather suitability, market outlook). Each bullet: one sentence.\n"
            "3. ALTERNATIVES: One sentence naming the runner-up crop and when it would be better.\n"
            "4. NEXT ACTION: One specific, concrete step the farmer should take this week.\n\n"
            "Be specific to THIS farm's conditions. Reference actual soil type, water source, "
            "local weather, and market prices when available. "
            "If weather or market data was unavailable, say so plainly. "
            "Do not invent prices or measurements. "
            "Do not produce generic advice that could apply to any farm."
        )
        location_parts = [
            farm.get("village"),
            farm.get("taluk"),
            farm.get("district"),
        ]
        location_str = ", ".join(p for p in location_parts if p) or "location not specified"

        user = (
            f"FARM DETAILS:\n"
            f"  Name: {farm.get('farm_name')}\n"
            f"  Location: {location_str}\n"
            f"  Soil type: {farm.get('soil_type')}\n"
            f"  Water source: {farm.get('water_source')}\n"
            f"  Irrigation: {farm.get('irrigation')}\n"
            f"  Area: {farm.get('area')} {farm.get('unit') or 'acres'}\n"
            f"\nWEATHER:\n  {weather_summary}\n"
        )
        if temp is not None:
            user += f"  Current temperature: {temp}°C\n"
        if rainfall is not None:
            user += f"  Rainfall: {rainfall} mm\n"
        if humidity is not None:
            user += f"  Humidity: {humidity}%\n"
        user += f"\nMARKET PRICES:\n  {market_summary}\n"
        if market_prices:
            user += "\n".join(market_prices[:7]) + "\n"
        user += (
            f"\nRANKED CROPS (by rule engine score):\n"
            + "\n".join(crop_lines)
            + "\n\nProvide your structured recommendation now."
        )
        text = run_completion(system=system, user=user, temperature=0.4)
        if not text:
            return {}
        return {"summary": text}

    def _score_crop(
        self,
        profile: CropProfile,
        farm,
        weather_context: WeatherContext,
        market_context: MarketContext,
    ) -> dict[str, object]:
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

        weather_adjustment, weather_risk, weather_summary = self._weather_adjustment(profile, weather_context, irrigation, water_source)
        market_adjustment, market_risk, market_summary = self._market_adjustment(profile, market_context)
        score += weather_adjustment + market_adjustment
        score = max(0, min(100, score))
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
        explanation_parts.append(f"weather context is {weather_summary}")
        explanation_parts.append(f"market context is {market_summary}")
        if weather_context.available:
            explanation_parts.append(f"weather risk is {weather_risk}")
        if market_context.available:
            explanation_parts.append(f"market signal is {market_risk}")

        return {
            "crop_name": profile.name,
            "score": score,
            "profit_estimate_band": profit_band,
            "weather_risk": weather_risk,
            "market_risk": market_risk,
            "explanation": "; ".join(explanation_parts),
            "weather_factors": weather_summary,
            "market_factors": market_summary,
        }

    def _weather_adjustment(
        self,
        profile: CropProfile,
        weather_context: WeatherContext,
        irrigation: str | None,
        water_source: str | None,
    ) -> tuple[int, str, str]:
        if not weather_context.available or not isinstance(weather_context.snapshot, dict):
            return 0, "unavailable", "weather data was unavailable"

        snapshot = weather_context.snapshot
        temperature = self._decimal(snapshot.get("temperature"))
        rainfall = self._decimal(snapshot.get("rainfall"))
        humidity = self._decimal(snapshot.get("humidity"))

        adjustment = 0
        notes: list[str] = []

        if temperature is not None:
            if Decimal("22") <= temperature <= Decimal("32"):
                adjustment += 5
                notes.append(f"temperature {temperature}C is favorable")
            elif Decimal("18") <= temperature <= Decimal("36"):
                adjustment += 2
                notes.append(f"temperature {temperature}C is acceptable")
            else:
                adjustment -= 4
                notes.append(f"temperature {temperature}C is stressful")

        if rainfall is not None:
            if profile.water_need == "high":
                if rainfall >= Decimal("5"):
                    adjustment += 5
                    notes.append(f"rainfall {rainfall}mm supports high water demand")
                elif rainfall >= Decimal("1"):
                    adjustment += 1
                    notes.append(f"rainfall {rainfall}mm is limited for high water demand")
                else:
                    adjustment -= 5
                    notes.append(f"rainfall {rainfall}mm is too low for high water demand")
            elif profile.water_need == "medium":
                if Decimal("1") <= rainfall <= Decimal("8"):
                    adjustment += 4
                    notes.append(f"rainfall {rainfall}mm suits medium water demand")
                elif rainfall == 0:
                    adjustment -= 3
                    notes.append("rainfall is absent")
                else:
                    adjustment -= 1
                    notes.append(f"rainfall {rainfall}mm is somewhat heavy")
            else:
                if rainfall <= Decimal("3"):
                    adjustment += 4
                    notes.append(f"rainfall {rainfall}mm suits low water demand")
                elif rainfall <= Decimal("8"):
                    adjustment += 1
                    notes.append(f"rainfall {rainfall}mm is acceptable for low water demand")
                else:
                    adjustment -= 4
                    notes.append(f"rainfall {rainfall}mm is heavy for low water demand")

        if humidity is not None:
            if Decimal("45") <= humidity <= Decimal("85"):
                adjustment += 1
                notes.append(f"humidity {humidity}% is balanced")
            elif humidity < Decimal("35") or humidity > Decimal("90"):
                adjustment -= 1
                notes.append(f"humidity {humidity}% is stressful")

        if irrigation in {"drip", "sprinkler"}:
            adjustment += 1
        if water_source in {"canal", "tank", "river", "borewell", "well"}:
            adjustment += 1

        if adjustment >= 6:
            risk = "low"
        elif adjustment >= 1:
            risk = "medium"
        else:
            risk = "high"

        summary = ", ".join(notes) if notes else "weather conditions were evaluated"
        return adjustment, risk, summary

    def _market_adjustment(self, profile: CropProfile, market_context: MarketContext) -> tuple[int, str, str]:
        if not market_context.available or not isinstance(market_context.snapshot, dict):
            return 0, "unavailable", "market data was unavailable"

        records = market_context.snapshot.get("records")
        if not isinstance(records, dict):
            return 0, "unavailable", "market data was unavailable"

        record = records.get(profile.name)
        if not isinstance(record, dict):
            return 0, "unavailable", "market data was unavailable for this crop"

        price = self._decimal(record.get("price"))
        msp = self._decimal(record.get("msp"))
        msp_source = str(record.get("msp_source") or "unavailable")
        price_band = str(record.get("price_band") or "unavailable")
        if price is None:
            return 0, "limited", f"market data exists for {profile.name} but price is incomplete"

        if msp is None or msp <= 0:
            return 1, "limited", f"price {price} available; MSP is reference-only ({msp_source})"

        spread = (price - msp) / msp
        msp_note = f"reference MSP ({MSP_SEASON_LABEL})" if msp_source in {"estimated", "reference"} else "MSP"
        if spread >= Decimal("0.20"):
            return 6, "supportive", f"price {price} is well above {msp_note} {msp}"
        if spread >= Decimal("0.05"):
            return 4, "supportive", f"price {price} is above {msp_note} {msp}"
        if spread >= Decimal("0.00"):
            return 2, "neutral", f"price {price} is near {msp_note} {msp}"
        if spread >= Decimal("-0.10"):
            return -1, "weak", f"price {price} is slightly below {msp_note} {msp}"
        return -4, "weak", f"price {price} is below {msp_note} {msp}"

    def _notes_from_context(self, weather_context: WeatherContext, market_context: MarketContext) -> str:
        weather_note = weather_context.summary if weather_context.available else "Weather data was unavailable."
        market_note = market_context.summary if market_context.available else "Market data was unavailable."
        risk_notes: list[str] = []
        if weather_context.available:
            risk_notes.append(f"Weather risk: {weather_context.risk}.")
        if market_context.available:
            risk_notes.append(f"Market signal: {market_context.risk}.")
        return f"{weather_note} {market_note} {' '.join(risk_notes)}".strip()

    def _season_from_weather(self, weather_context: WeatherContext) -> str:
        if not weather_context.available or not isinstance(weather_context.snapshot, dict):
            return "unavailable"
        forecast_date = weather_context.snapshot.get("forecast_date")
        if not isinstance(forecast_date, str):
            return "current"
        if "-" in forecast_date:
            month = int(forecast_date[5:7])
            if month in {6, 7, 8, 9}:
                return "kharif"
            if month in {10, 11, 12}:
                return "rabi"
        return "current"

    def _confidence_from_scores(self, top_three: list[dict[str, object]]) -> Decimal:
        """Recommendation STRENGTH (not statistical confidence).

        This is the mean rule-score of the top-3 crops on a 0–1 scale. It
        expresses how strongly the farm profile matches the ranked crops —
        it is not a probability that the advice is correct.
        """
        if not top_three:
            return Decimal("0.00")
        average_score = sum(int(item["score"]) for item in top_three) / len(top_three)
        strength = Decimal(str(average_score / 100)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        return strength

    def _normalize(self, value: object) -> str | None:
        if value is None:
            return None
        text = str(value).strip().lower()
        return text or None

    def _decimal(self, value: object) -> Decimal | None:
        if value is None:
            return None
        return Decimal(str(value))
