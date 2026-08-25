from fastapi import APIRouter

from app.core.config import settings

router = APIRouter()


@router.get("/health")
def admin_status() -> dict[str, str]:
    return {"message": "admin module active"}


@router.get("/providers")
def provider_status() -> dict[str, object]:
    """Diagnostics for which external providers are configured.

    Reports only boolean configuration state — secret values are never returned.
    """
    def configured(value: str | None) -> bool:
        return bool(value and value.strip())

    return {
        "weather_provider": settings.weather_provider,
        "weather": {
            "openweather_key_configured": configured(settings.openweather_api_key),
            "open_meteo_requires_key": False,
        },
        "market_provider": settings.market_provider,
        "market": {
            "data_gov_in_key_configured": configured(settings.data_gov_in_api_key),
        },
        "assistant_provider": settings.assistant_provider,
        "assistant": {
            "groq_key_configured": configured(settings.groq_api_key),
            "openrouter_key_configured": configured(settings.openrouter_api_key),
            "gemini_key_configured": configured(settings.gemini_api_key),
            "sarvam_key_configured": configured(settings.sarvam_api_key),
        },
        "plantnet_key_configured": configured(settings.plantnet_api_key),
        "maptiler_key_configured": configured(settings.maptiler_api_key),
        "locationiq_key_configured": configured(settings.locationiq_api_key),
        "openaq_key_configured": configured(settings.openaq_api_key),
        "copernicus_credentials_configured": configured(
            settings.copernicus_client_id
        ) and configured(settings.copernicus_client_secret),
    }
