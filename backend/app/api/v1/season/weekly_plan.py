from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.repositories.farms import FarmRepository
from app.services.llm import run_completion
from app.services.weather import WeatherService
from app.services.market import MarketService

router = APIRouter()


@router.post("/generate")
def generate_weekly_plan(
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    farm_repo = FarmRepository(db)
    farms = farm_repo.list_for_user(user[0])
    if not farms:
        return {"tasks": [], "error": "No farms found"}

    farm = farms[0]
    weather_svc = WeatherService(db)
    market_svc = MarketService(db)

    weather_ctx = weather_svc.build_context(
        district=farm.district, taluk=farm.taluk,
        latitude=farm.latitude, longitude=farm.longitude,
    )
    market_ctx = market_svc.build_context(
        district=farm.district,
        crop_names=["paddy", "maize", "cotton", "ragi", "tomato", "banana"],
    )

    weather_summary = weather_ctx.summary if weather_ctx.available else "Weather data unavailable"
    market_summary = market_ctx.summary if market_ctx.available else "Market data unavailable"

    system = (
        "You are Prakruti's farming assistant for Karnataka, India. "
        "Generate a practical weekly farming checklist. "
        "Return ONLY a JSON array of tasks. Each task: "
        '{"title": "short task", "description": "one sentence", "priority": "high|medium|low", "category": "irrigation|pest|market|soil|general"}. '
        "Return 5-8 tasks. No markdown, no code blocks."
    )
    user_msg = (
        f"Farm: {farm.farm_name} in {farm.village or ''}, {farm.taluk or ''}, {farm.district or ''}\n"
        f"Soil: {farm.soil_type or 'unknown'}, Irrigation: {farm.irrigation or 'unknown'}, Water: {farm.water_source or 'unknown'}\n"
        f"Weather: {weather_summary}\nMarket: {market_summary}\n"
        "Generate weekly tasks now."
    )

    text = run_completion(system=system, user=user_msg, temperature=0.4, max_tokens=800)
    if not text:
        return {"tasks": [], "error": "AI service unavailable"}

    import json
    try:
        text = text.strip().removeprefix("```json").removeprefix("```JSON").removesuffix("```").strip()
        start = text.find("[")
        end = text.rfind("]")
        if start >= 0 and end > start:
            tasks = json.loads(text[start:end+1])
            return {"tasks": tasks}
    except Exception:
        pass

    return {"tasks": [], "error": "Could not parse AI response"}
