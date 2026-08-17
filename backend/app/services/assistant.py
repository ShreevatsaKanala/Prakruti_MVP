from __future__ import annotations

import json
import logging
from dataclasses import dataclass
from decimal import Decimal
from typing import Any
from uuid import UUID

import httpx
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.repositories.farms import FarmRepository
from app.schemas.chat import ChatResponse
from app.services.market import MarketService
from app.services.recommendation import CROP_PROFILES, RecommendationService
from app.services.weather import WeatherService

logger = logging.getLogger(__name__)
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"


@dataclass(frozen=True)
class AssistantPromptContext:
    farmer_name: str | None
    crop: str | None
    district: str | None
    taluk: str | None
    soil: str | None
    irrigation: str | None
    weather_summary: str | None
    rainfall_mm: str | None
    temperature: str | None
    market_crop: str | None
    market_price: str | None
    market_summary: str | None
    recommendation_crop: str | None
    recommendation_confidence: str | None
    recommendation_notes: str | None
    has_farm: bool


class AssistantService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.farm_repo = FarmRepository(db)
        self.weather_service = WeatherService(db)
        self.market_service = MarketService(db)
        self.recommendation_service = RecommendationService(db)

    def chat(
        self,
        *,
        message: str,
        farm_id: UUID | None,
        user_id: UUID | None,
    ) -> ChatResponse:
        if farm_id is not None and user_id is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required for farm context")

        ctx = self._build_prompt_context(farm_id=farm_id, user_id=user_id)
        template_text = self._deterministic_reply(message, ctx)
        llm_text = self._call_openrouter(message=message, ctx=ctx)
        if llm_text:
            return ChatResponse(text=llm_text, source="llm")
        return ChatResponse(text=template_text, source="template")

    def _build_prompt_context(self, *, farm_id: UUID | None, user_id: UUID | None) -> AssistantPromptContext:
        if farm_id is None or user_id is None:
            return AssistantPromptContext(
                farmer_name=None,
                crop=None,
                district=None,
                taluk=None,
                soil=None,
                irrigation=None,
                weather_summary=None,
                rainfall_mm=None,
                temperature=None,
                market_crop=None,
                market_price=None,
                market_summary=None,
                recommendation_crop=None,
                recommendation_confidence=None,
                recommendation_notes=None,
                has_farm=False,
            )

        farm = self.farm_repo.get_by_id(farm_id=farm_id, user_id=user_id)
        if farm is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Farm not found")

        weather = self.weather_service.build_context(
            district=farm.district,
            taluk=farm.taluk,
            latitude=farm.latitude,
            longitude=farm.longitude,
        )
        crop_names = [profile.name for profile in CROP_PROFILES]
        market = self.market_service.build_context(district=farm.district, crop_names=crop_names)
        recommendation = self.recommendation_service.generate_recommendation(user_id=user_id, farm_id=farm_id)

        snapshot = weather.snapshot or {}
        top_crop = recommendation.top_crops[0] if recommendation.top_crops else None
        market_crop = None
        market_price = None
        if market.available and market.snapshot:
            records = market.snapshot.get("records") if isinstance(market.snapshot, dict) else None
            if isinstance(records, dict) and records:
                first_key = next(iter(records))
                row = records[first_key]
                if isinstance(row, dict):
                    market_crop = str(row.get("crop") or first_key)
                    price = row.get("price")
                    market_price = str(price) if price is not None else None

        return AssistantPromptContext(
            farmer_name=None,
            crop=top_crop.crop_name if top_crop else None,
            district=farm.district,
            taluk=farm.taluk,
            soil=farm.soil_type,
            irrigation=farm.irrigation,
            weather_summary=weather.summary if weather.available else weather.summary,
            rainfall_mm=str(snapshot.get("rainfall")) if snapshot.get("rainfall") is not None else None,
            temperature=str(snapshot.get("temperature")) if snapshot.get("temperature") is not None else None,
            market_crop=market_crop,
            market_price=market_price,
            market_summary=market.summary,
            recommendation_crop=top_crop.crop_name if top_crop else None,
            recommendation_confidence=str(recommendation.confidence) if recommendation.confidence is not None else None,
            recommendation_notes=recommendation.notes,
            has_farm=True,
        )

    def _structured_payload(self, ctx: AssistantPromptContext) -> dict[str, Any]:
        return {
            "has_farm_context": ctx.has_farm,
            "district": ctx.district,
            "taluk": ctx.taluk,
            "soil": ctx.soil,
            "irrigation": ctx.irrigation,
            "weather": {
                "summary": ctx.weather_summary,
                "temperature_c": ctx.temperature,
                "rainfall_mm": ctx.rainfall_mm,
            },
            "market": {
                "summary": ctx.market_summary,
                "crop": ctx.market_crop,
                "modal_price_per_quintal": ctx.market_price,
            },
            "recommendation": {
                "top_crop": ctx.recommendation_crop,
                "confidence": ctx.recommendation_confidence,
                "notes": ctx.recommendation_notes,
            },
        }

    def _system_prompt(self, ctx: AssistantPromptContext) -> str:
        data_json = json.dumps(self._structured_payload(ctx), ensure_ascii=False)
        return (
            "You are Ankur, a farm intelligence assistant for Prakruti (Indian agriculture). "
            "Answer in clear, practical language for farmers. "
            "Use ONLY the structured farm data JSON provided below for weather, market prices, "
            "crop recommendations, and risk — do not invent mandi prices, temperatures, or crop scores. "
            "If the user asks for data not in the JSON or has_farm_context is false, say "
            "you do not have that information and suggest opening the farmer dashboard or selecting a farm. "
            "Keep replies concise (under 120 words unless listing forecast days).\n\n"
            f"STRUCTURED_DATA:\n{data_json}"
        )

    def _call_openrouter(self, *, message: str, ctx: AssistantPromptContext) -> str | None:
        api_key = settings.openrouter_api_key
        if not api_key:
            return None

        models = [settings.openrouter_model, settings.openrouter_fallback_model]
        body = {
            "messages": [
                {"role": "system", "content": self._system_prompt(ctx)},
                {"role": "user", "content": message},
            ],
        }

        # Free tier: 20 req/min, 50/day (1,000/day with $10 credit) — demo/pitch only, not production scale.
        for model in models:
            try:
                response = httpx.post(
                    OPENROUTER_URL,
                    headers={
                        "Authorization": f"Bearer {api_key}",
                        "Content-Type": "application/json",
                    },
                    json={**body, "model": model},
                    timeout=settings.provider_http_timeout_seconds,
                )
                if response.status_code != 200:
                    logger.warning("OpenRouter model %s failed: %s %s", model, response.status_code, response.text[:200])
                    continue
                payload = response.json()
                choices = payload.get("choices")
                if not isinstance(choices, list) or not choices:
                    continue
                message_obj = choices[0].get("message") if isinstance(choices[0], dict) else None
                content = message_obj.get("content") if isinstance(message_obj, dict) else None
                if isinstance(content, str) and content.strip():
                    return content.strip()
            except httpx.HTTPError as exc:
                logger.warning("OpenRouter request failed for %s: %s", model, exc)
        return None

    def _deterministic_reply(self, prompt: str, ctx: AssistantPromptContext) -> str:
        q = prompt.lower()
        crop = ctx.crop or ctx.recommendation_crop or "your crop"
        district = ctx.district or "your farm"
        rain = _decimal_or_zero(ctx.rainfall_mm)

        if not ctx.has_farm:
            return (
                "I can help with weather, market prices, recommendations, inputs, dealers, and contracts "
                "when you are signed in with a farm profile. Open the farmer dashboard or log in to link your farm."
            )

        if "irrigate" in q:
            if rain > Decimal("5"):
                return (
                    f"Rain is expected ({ctx.rainfall_mm} mm in forecast). "
                    "Consider delaying irrigation unless soil is very dry."
                )
            return "Conditions look manageable. Light irrigation may help if soil moisture is low — check field moisture first."

        if "rain" in q or "weather" in q:
            return f"Here is your weather context for {district}: {ctx.weather_summary or 'Weather data unavailable.'}"

        if "price" in q or "sell" in q or "market" in q:
            if ctx.market_price and ctx.market_crop:
                return f"Current market signal for {ctx.market_crop}: ₹{ctx.market_price}/quintal ({ctx.market_summary or 'live mandi'})."
            return ctx.market_summary or "Market data was unavailable for this farm location."

        if "recommend" in q or "why" in q:
            conf = ctx.recommendation_confidence or "—"
            return (
                f"Ankur ranked {ctx.recommendation_crop or crop} with confidence {conf} "
                f"based on soil ({ctx.soil or '—'}), weather, and market signals."
            )

        if "today" in q or "do" in q:
            return f"Today: check weather, review market prices, and verify input timing for {crop}."

        if "risk" in q:
            return f"Primary risks for {crop} include weather volatility. Monitor field conditions in {district}."

        return (
            "I can help with weather, market, recommendations, inputs, dealers, and contracts. "
            "Try a suggested question below."
        )


def _decimal_or_zero(value: str | None) -> Decimal:
    if value is None:
        return Decimal("0")
    try:
        return Decimal(value)
    except Exception:
        return Decimal("0")
