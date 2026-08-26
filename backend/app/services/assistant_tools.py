from __future__ import annotations

import json
import logging
from datetime import date, datetime, timedelta
from decimal import Decimal
from typing import Any
from uuid import UUID

from fastapi import HTTPException

from app.core.config import settings
from app.providers.geocoding import resolve_coordinates
from app.repositories.auth import AuthRepository
from app.repositories.farms import FarmRepository
from app.schemas.recommendation import RecommendationResponse
from app.services.intelligence_location import ResolvedLocation, resolve_user_location
from app.services.market import MarketService
from app.services.onboarding import OnboardingService
from app.services.persistence import CreditLoanService, DiagnosisService
from app.services.recommendation import CROP_PROFILES, RecommendationService
from app.services.weather import WeatherService

logger = logging.getLogger(__name__)

# PROVENANCE: DEMO — sample dealers shown in the app prototype. Not a live
# partner network; never describe these as live listings.
PARTNER_DEALERS = [
    {
        "name": "Sri Venkateswara Agro",
        "location": "Hunsur Road, Mysuru",
        "distance_km": 1.8,
        "verified": True,
        "categories": ["Seeds", "Pesticides", "Fertilizer"],
        "phone": "+91 98765 43210",
        "sample": True,
    },
    {
        "name": "Krishna Seeds & Inputs",
        "location": "Nanjangud, Mysuru",
        "distance_km": 3.2,
        "verified": True,
        "categories": ["Seeds", "Fertilizer", "Tools"],
        "phone": "+91 98765 11122",
        "sample": True,
    },
]

# PROVENANCE: DEMO — sample forward-contract opportunities. No real buyers.
FORWARD_CONTRACTS = [
    {
        "id": "fc-tomato-1",
        "crop": "tomato",
        "buyer": "Sri Venkateswara Agro",
        "quantity_quintals": 18,
        "offered_price_per_quintal": 3150,
        "delivery": "15–25 Nov",
        "sample": True,
    },
    {
        "id": "fc-ragi-1",
        "crop": "ragi",
        "buyer": "Krishna Seeds & Inputs",
        "quantity_quintals": 24,
        "offered_price_per_quintal": 3400,
        "delivery": "1–15 Dec",
        "sample": True,
    },
    {
        "id": "fc-groundnut-1",
        "crop": "groundnut",
        "buyer": "Sri Venkateswara Agro",
        "quantity_quintals": 12,
        "offered_price_per_quintal": 6200,
        "delivery": "20 Oct–5 Nov",
        "sample": True,
    },
]

PRAKRUTI_GUIDE = {
    "product": "Prakruti is a farm operating system for Indian farmers: weather, mandi prices, crop recommendations, marketplace, forward contracts, credit, dealers, and crop diagnosis.",
    "screens": {
        "dashboard": "Home view with farm status, weather, mandi prices, recommendations, and today's actions.",
        "market": "Mandi board from Agmarknet: last print, change vs previous, range, and MSP.",
        "price_intelligence": "Harvest-window price outlook and crop profitability comparison.",
        "marketplace": "Buy and sell produce, manage listings, and checkout.",
        "contracts": "Forward-sale opportunities and interest / confirmation status.",
        "recommendations": "Ranked crops for this farm using soil, weather, and market signals.",
        "diagnose": "Photo + notes for crop issues; species identification when a photo is attached.",
        "credit": "Working-capital offer based on mandi collateral value.",
        "dealers": "Verified input partners near the farm.",
        "season": "In-season crop plan and input timing.",
        "ankur": "This assistant. Ask anything about the farm, markets, weather, or how to use Prakruti.",
        "profile_settings": "Farmer name, language, location, and farm plots.",
    },
    "how_to_ask": "Ask in English or Kannada. Use crop names freely (ragi, paddy, tomato). Ankur reads live Prakruti data via tools.",
}


OPENAI_TOOLS: list[dict[str, Any]] = [
    {
        "type": "function",
        "function": {
            "name": "get_farmer_and_farm",
            "description": "Get the signed-in farmer profile and farm (location, soil, irrigation, area, current crop).",
            "parameters": {"type": "object", "properties": {}, "additionalProperties": False},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_weather",
            "description": "Current weather and 16-day forecast for the farmer's farm.",
            "parameters": {"type": "object", "properties": {}, "additionalProperties": False},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_market_price",
            "description": "Agmarknet mandi price for a crop at the farmer's district. Omit crop to use the current farm crop.",
            "parameters": {
                "type": "object",
                "properties": {"crop": {"type": "string", "description": "Crop name, e.g. ragi, paddy, tomato"}},
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_market_overview",
            "description": "District mandi overview across major crops (live prints and last known).",
            "parameters": {"type": "object", "properties": {}, "additionalProperties": False},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_crop_recommendation",
            "description": "Latest Prakruti crop recommendation, scores, and why it was ranked.",
            "parameters": {"type": "object", "properties": {}, "additionalProperties": False},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_air_quality",
            "description": "Nearby air quality (PM2.5) for the farm coordinates.",
            "parameters": {"type": "object", "properties": {}, "additionalProperties": False},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_flood_risk",
            "description": "River discharge / flood signal for the farm coordinates.",
            "parameters": {"type": "object", "properties": {}, "additionalProperties": False},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_ndvi",
            "description": "Satellite vegetation (NDVI) around the farm. This is vegetation greenness, not a disease diagnosis.",
            "parameters": {"type": "object", "properties": {}, "additionalProperties": False},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_climate_history",
            "description": "Recent observed weather (archive) or NASA POWER daily climate for the farm.",
            "parameters": {
                "type": "object",
                "properties": {
                    "source": {
                        "type": "string",
                        "enum": ["archive", "nasa"],
                        "description": "archive = Open-Meteo historical; nasa = NASA POWER",
                    }
                },
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_diagnosis_reports",
            "description": "Recent crop diagnosis reports the farmer submitted in Prakruti.",
            "parameters": {"type": "object", "properties": {}, "additionalProperties": False},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_credit_status",
            "description": "Farmer working-capital / credit application status stored in Prakruti.",
            "parameters": {"type": "object", "properties": {}, "additionalProperties": False},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_input_plan",
            "description": "Generic reference input plan (seed, fertilizer, sprays) with indicative unit prices for a crop. Not farm-specific.",
            "parameters": {
                "type": "object",
                "properties": {"crop": {"type": "string"}},
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_nearby_dealers",
            "description": "Sample input dealers shown in the Prakruti prototype — not a live partner network.",
            "parameters": {"type": "object", "properties": {}, "additionalProperties": False},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_forward_contracts",
            "description": "Sample forward-sale opportunities shown in the Prakruti prototype — no live buyers yet.",
            "parameters": {"type": "object", "properties": {}, "additionalProperties": False},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "explain_prakruti",
            "description": "Explain a Prakruti screen or how to complete a task in the app.",
            "parameters": {
                "type": "object",
                "properties": {
                    "topic": {
                        "type": "string",
                        "description": "dashboard, market, marketplace, contracts, recommendations, diagnose, credit, dealers, season, ankur, or a free-text task"
                    }
                },
                "required": ["topic"],
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_help",
            "description": "Get detailed help content for a specific Prakruti feature or topic. Use this when users ask how to use a feature or need help with the app.",
            "parameters": {
                "type": "object",
                "properties": {
                    "topic": {
                        "type": "string",
                        "description": "The help topic: getting_started, farm_location, weekly_plan, season_journal, recommendations, marketplace, credit, forward_contracts, ankur"
                    }
                },
                "required": ["topic"],
                "additionalProperties": False,
            },
        },
    },
]


def gemini_function_declarations() -> list[dict[str, Any]]:
    declarations: list[dict[str, Any]] = []
    for tool in OPENAI_TOOLS:
        fn = tool.get("function")
        if isinstance(fn, dict):
            declarations.append(
                {
                    "name": fn.get("name"),
                    "description": fn.get("description"),
                    "parameters": fn.get("parameters") or {"type": "object", "properties": {}},
                }
            )
    return declarations


def dump_json(payload: Any, *, limit: int = 6000) -> str:
    text = json.dumps(payload, ensure_ascii=False, default=_json_default)
    if len(text) > limit:
        return text[: limit - 20] + "…[truncated]"
    return text


def _json_default(value: Any) -> Any:
    if isinstance(value, Decimal):
        return str(value)
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    if hasattr(value, "model_dump"):
        return value.model_dump(mode="json")
    return str(value)


class AnkurToolbelt:
    def __init__(self, db, *, user_id: UUID | None, farm_id: UUID | None) -> None:
        self.db = db
        self.user_id = user_id
        self.farm_id = farm_id
        self.weather_service = WeatherService(db)
        self.market_service = MarketService(db)
        self.recommendation_service = RecommendationService(db)

    def execute(self, name: str, arguments: dict[str, Any] | None) -> str:
        args = arguments or {}
        try:
            handler = getattr(self, f"tool_{name}", None)
            if handler is None:
                return dump_json({"error": f"Unknown tool {name}"})
            result = handler(**_kwargs_for(handler, args))
            return dump_json(result)
        except Exception as exc:
            logger.exception("Ankur tool %s failed", name)
            return dump_json({"error": str(exc), "tool": name})

    def tool_get_farmer_and_farm(self) -> dict[str, Any]:
        if self.user_id is None:
            return {"signed_in": False, "message": "User is not signed in."}
        user = AuthRepository(self.db).get_user_by_id(self.user_id)
        status = OnboardingService(self.db).get_status(self.user_id)
        loc = self._location()
        return {
            "signed_in": True,
            "farmer": {
                "name": user.full_name if user is not None else status.full_name,
                "phone": status.phone,
                "language": status.preferred_language,
            },
            "onboarding_completed": status.onboarding_completed,
            "season": {
                "phase": status.season_phase,
                "has_sown": status.has_sown_this_season,
                "current_crop": status.season_crop.crop if status.season_crop else None,
                "crop_age": status.season_crop.crop_age_band if status.season_crop else None,
                "crop_condition": status.season_crop.crop_condition if status.season_crop else None,
                "previous_crop": status.previous_season_crop,
            },
            "farm": {
                "id": loc.farm_id if loc else None,
                "name": loc.farm_name if loc else (status.farm.farm_name if status.farm else None),
                "district": loc.district if loc else status.district,
                "taluk": loc.taluk if loc else status.taluk,
                "village": loc.village if loc else status.village,
                "soil": status.farm.soil_type if status.farm else None,
                "irrigation": status.farm.irrigation if status.farm else None,
                "water_source": status.farm.water_source if status.farm else None,
                "area": str(status.farm.area) if status.farm and status.farm.area is not None else None,
                "unit": status.farm.unit if status.farm else None,
            },
        }

    def tool_get_weather(self) -> dict[str, Any]:
        loc = self._require_location()
        if isinstance(loc, dict):
            return loc
        intel = self.weather_service.get_intelligence(
            district=loc.district,
            taluk=loc.taluk,
            village=loc.village,
            latitude=loc.latitude,
            longitude=loc.longitude,
        )
        return intel.model_dump(mode="json")

    def tool_get_market_price(self, crop: str | None = None) -> dict[str, Any]:
        loc = self._require_location()
        if isinstance(loc, dict):
            return loc
        chosen = (crop or self._current_crop() or "ragi").strip().lower()
        intel = self.market_service.get_intelligence(
            district=loc.district,
            crop=chosen,
            farm_latitude=loc.latitude,
            farm_longitude=loc.longitude,
        )
        return intel.model_dump(mode="json")

    def tool_get_market_overview(self) -> dict[str, Any]:
        loc = self._require_location()
        if isinstance(loc, dict):
            return loc
        crops = [profile.name for profile in CROP_PROFILES]
        overview = self.market_service.get_overview(district=loc.district, crops=crops)
        return overview.model_dump(mode="json")

    def tool_get_crop_recommendation(self) -> dict[str, Any]:
        if self.user_id is None:
            return {"error": "Sign in to load recommendations."}
        existing = self.recommendation_service.list_recommendations(user_id=self.user_id, limit=1)
        if existing:
            return self._recommendation_payload(existing[0])
        loc = self._location()
        if loc is None or loc.farm_id is None:
            return {"available": False, "message": "No recommendation yet. Generate one from Recommendations."}
        rec = self.recommendation_service.generate_recommendation(
            user_id=self.user_id, farm_id=UUID(loc.farm_id)
        )
        return self._recommendation_payload(rec)

    def tool_get_air_quality(self) -> dict[str, Any]:
        coords = self._coords()
        if coords is None:
            return {"available": False, "message": "Farm coordinates are needed for air quality."}
        from app.providers.openaq import get_aqi

        return get_aqi(coords[0], coords[1])

    def tool_get_flood_risk(self) -> dict[str, Any]:
        coords = self._coords()
        if coords is None:
            return {"available": False, "message": "Farm coordinates are needed for flood risk."}
        from app.providers.openaq import get_flood_risk

        return get_flood_risk(coords[0], coords[1])

    def tool_get_ndvi(self) -> dict[str, Any]:
        coords = self._coords()
        if coords is None:
            return {"available": False, "message": "Farm coordinates are needed for NDVI."}
        from app.providers.copernicus import field_ndvi

        return field_ndvi(coords[0], coords[1])

    def tool_get_climate_history(self, source: str = "archive") -> dict[str, Any]:
        coords = self._coords()
        if coords is None:
            return {"available": False, "message": "Farm coordinates are needed for climate history."}
        end = date.today() - timedelta(days=2)
        start = end - timedelta(days=29)
        try:
            if source == "nasa":
                from app.providers.nasa_power import NasaPowerProvider

                return NasaPowerProvider().get_daily(latitude=coords[0], longitude=coords[1], start=start, end=end)
            from app.providers.openmeteo import OpenMeteoWeatherProvider

            return OpenMeteoWeatherProvider().get_historical(
                latitude=coords[0], longitude=coords[1], start=start, end=end
            )
        except Exception as exc:
            return {"available": False, "error": str(exc)}

    def tool_get_diagnosis_reports(self) -> dict[str, Any]:
        if self.user_id is None:
            return {"error": "Sign in to load diagnosis reports."}
        reports = DiagnosisService(self.db).list_reports(self.user_id)
        return {"reports": [item.model_dump(mode="json") for item in reports[:8]]}

    def tool_get_credit_status(self) -> dict[str, Any]:
        if self.user_id is None:
            return {"error": "Sign in to load credit status."}
        return CreditLoanService(self.db).get_loan(self.user_id).model_dump(mode="json")

    def tool_get_input_plan(self, crop: str | None = None) -> dict[str, Any]:
        chosen = (crop or self._current_crop() or "your crop").strip()
        return {
            "crop": chosen,
            # PROVENANCE: REFERENCE — generic typical input plan, not farm-specific.
            "reference": True,
            "note": "Generic typical input plan and indicative prices, not farm-specific advice.",
            "plan": [
                {"name": "Recommended seed variety", "timing": "Before sowing", "qty": "5 kg/acre", "unit_price_inr": 190},
                {"name": "SSP", "timing": "At sowing", "qty": "50 kg/acre", "unit_price_inr": 25},
                {"name": "Pendimethalin", "timing": "Within 3 days of sowing", "qty": "1 L/acre", "unit_price_inr": 720},
                {"name": "Trichoderma + Pseudomonas", "timing": "Week 1–2", "qty": "2 kg/acre", "unit_price_inr": 445},
                {"name": "Mancozeb 75% WP", "timing": "Week 3–4 if humid", "qty": "1 kg/acre", "unit_price_inr": 620},
            ],
            "buy": "Open Dealers in Prakruti to order through a verified partner.",
        }

    def tool_get_nearby_dealers(self) -> dict[str, Any]:
        loc = self._location()
        return {
            "district": loc.district if loc else None,
            "dealers": PARTNER_DEALERS,
            "sample": True,
            "note": "These are sample dealer listings shown in the app prototype, not a live partner network.",
        }

    def tool_get_forward_contracts(self) -> dict[str, Any]:
        return {
            "opportunities": FORWARD_CONTRACTS,
            "open_in_app": "/contracts",
            "sample": True,
            "note": "Sample forward-contract opportunities shown in the app; no live buyers are connected yet.",
        }

    def tool_explain_prakruti(self, topic: str = "product") -> dict[str, Any]:
        key = topic.strip().lower().replace(" ", "_")
        screens = PRAKRUTI_GUIDE["screens"]
        match = screens.get(key)
        if match is None:
            for name, text in screens.items():
                if key in name or name in key or key in text.lower():
                    match = text
                    key = name
                    break
        return {
            "product": PRAKRUTI_GUIDE["product"],
            "topic": key,
            "explanation": match or PRAKRUTI_GUIDE["how_to_ask"],
            "screens": screens,
        }

    def tool_get_help(self, topic: str) -> dict[str, Any]:
        from app.api.v1.help.router import HELP_CONTENT

        key = topic.strip().lower().replace(" ", "_")
        section = HELP_CONTENT.get(key)
        if not section:
            return {
                "error": f"Topic '{topic}' not found",
                "available_topics": list(HELP_CONTENT.keys()),
            }
        return section

    def _recommendation_payload(self, rec: RecommendationResponse) -> dict[str, Any]:
        return rec.model_dump(mode="json")

    def _current_crop(self) -> str | None:
        if self.user_id is None:
            return None
        status = OnboardingService(self.db).get_status(self.user_id)
        if status.season_crop and status.season_crop.crop:
            return status.season_crop.crop
        recs = self.recommendation_service.list_recommendations(user_id=self.user_id, limit=1)
        if recs and recs[0].top_crops:
            return recs[0].top_crops[0].crop_name
        return status.previous_season_crop

    def _location(self) -> ResolvedLocation | None:
        if self.user_id is None:
            return None
        try:
            return resolve_user_location(self.db, self.user_id, self.farm_id)
        except HTTPException:
            farms = FarmRepository(self.db).list_for_user(user_id=self.user_id)
            if not farms:
                return None
            farm = farms[0]
            return ResolvedLocation(
                farm_id=str(farm.id),
                farm_name=farm.farm_name,
                district=farm.district,
                taluk=farm.taluk,
                village=farm.village,
                latitude=farm.latitude,
                longitude=farm.longitude,
            )

    def _require_location(self) -> ResolvedLocation | dict[str, Any]:
        loc = self._location()
        if loc is None:
            return {"error": "No farm or location profile yet. Complete onboarding so Ankur can load live data."}
        return loc

    def _coords(self) -> tuple[float, float] | None:
        loc = self._location()
        if loc is None:
            return None
        if loc.latitude is not None and loc.longitude is not None:
            try:
                return float(loc.latitude), float(loc.longitude)
            except (TypeError, ValueError):
                pass
        if settings.weather_provider.lower() in {"mock", "noop", "off"}:
            return None
        return resolve_coordinates(
            district=loc.district,
            taluk=loc.taluk,
            village=loc.village,
            latitude=loc.latitude,
            longitude=loc.longitude,
        )


def _kwargs_for(handler, args: dict[str, Any]) -> dict[str, Any]:
    import inspect

    params = inspect.signature(handler).parameters
    return {key: args[key] for key in params if key in args and key != "self"}
