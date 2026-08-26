try:
    import truststore

    truststore.inject_into_ssl()
except ImportError:
    pass

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.admin.router import router as admin_router
from app.api.v1.dealer.router import router as dealer_router
from app.api.v1.farmer.router import router as farmer_router
from app.api.v1.auth.router import router as auth_router
from app.api.v1.chat.router import router as chat_router
from app.api.v1.speech.router import router as speech_router
from app.api.v1.location.router import router as location_router
from app.api.v1.farms.router import router as farms_router
from app.api.v1.forward_contract.router import router as forward_contract_router
from app.api.v1.market.router import router as market_router
from app.api.v1.onboarding.router import router as onboarding_router
from app.api.v1.recommendation.router import router as recommendation_router
from app.api.v1.season.router import router as season_router
from app.api.v1.weather.router import router as weather_router
from app.api.v1.help.router import router as help_router
from app.core.config import settings

app = FastAPI(title="Prakruti Backend", version="0.1.0")

cors_kwargs: dict[str, object] = {
    "allow_credentials": True,
    "allow_methods": ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    "allow_headers": ["Authorization", "Content-Type"],
}
configured_origins = [item.strip() for item in settings.cors_origins.split(",") if item.strip()]
if settings.environment == "development" and not configured_origins:
    cors_kwargs["allow_origin_regex"] = r"https?://(localhost|127\.0\.0\.1)(:\d+)?"
else:
    cors_kwargs["allow_origins"] = configured_origins or [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]
    cors_kwargs["allow_origin_regex"] = (
        r"https://([a-z0-9-]+\.)*(vercel\.app|onrender\.com|railway\.app|fly\.dev)"
    )

app.add_middleware(CORSMiddleware, **cors_kwargs)


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok", "environment": settings.environment}


app.include_router(auth_router, prefix="/api/v1/auth", tags=["auth"])
app.include_router(farms_router, prefix="/api/v1/farms", tags=["farms"])
app.include_router(recommendation_router, prefix="/api/v1/recommendation", tags=["recommendation"])
app.include_router(weather_router, prefix="/api/v1/weather", tags=["weather"])
app.include_router(market_router, prefix="/api/v1/market", tags=["market"])
app.include_router(onboarding_router, prefix="/api/v1/onboarding", tags=["onboarding"])
app.include_router(chat_router, prefix="/api/v1/chat", tags=["chat"])
app.include_router(speech_router, prefix="/api/v1/speech", tags=["speech"])
app.include_router(location_router, prefix="/api/v1/location", tags=["location"])
app.include_router(dealer_router, prefix="/api/v1/dealer", tags=["dealer"])
app.include_router(farmer_router, prefix="/api/v1/farmer", tags=["farmer"])
app.include_router(forward_contract_router, prefix="/api/v1/forward-interest", tags=["forward-contract"])
app.include_router(admin_router, prefix="/api/v1/admin", tags=["admin"])
app.include_router(season_router, prefix="/api/v1/season", tags=["season"])
app.include_router(help_router, prefix="/api/v1/help", tags=["help"])
