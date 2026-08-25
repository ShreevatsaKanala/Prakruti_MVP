from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    database_url: str
    supabase_url: str | None = None
    supabase_anon_key: str | None = None
    supabase_service_role_key: str | None = None
    jwt_secret_key: str = "dev-secret-change-me"
    jwt_refresh_secret_key: str = "dev-refresh-secret-change-me"
    jwt_access_token_ttl_minutes: int = 15
    jwt_refresh_token_ttl_days: int = 7
    environment: str = "development"
    weather_provider: str = "openweather"
    market_provider: str = "data_gov_in"
    openweather_api_key: str | None = None
    data_gov_in_api_key: str | None = None
    # data.gov.in resource IDs (dataset identifiers — NOT the API key):
    #   current: "Current Daily Price of Various Commodities from Various Markets (Mandi)"
    #   variety: "Variety-wise Daily Market Prices Data of Commodity" (full Agmarknet dump)
    data_gov_in_current_resource_id: str = "9ef84268-d588-465a-a308-a864a43d0070"
    data_gov_in_variety_resource_id: str = "35985678-0d79-46b4-9ed6-6f13308a1d24"
    # Variety-wise dataset is filtered by state; Prakruti's scope is Karnataka.
    data_gov_in_state: str = "Karnataka"
    weather_cache_ttl_seconds: int = 3600
    market_cache_ttl_seconds: int = 86400
    provider_http_timeout_seconds: float = 10.0
    openrouter_api_key: str | None = None
    openrouter_model: str = "google/gemma-4-26b-a4b-it:free"
    openrouter_fallback_model: str = "google/gemma-4-31b-it:free"
    sarvam_api_key: str | None = None
    assistant_provider: str = "groq"
    groq_api_key: str | None = None
    groq_model: str = "openai/gpt-oss-20b"
    gemini_api_key: str | None = None
    plantnet_api_key: str | None = None
    maptiler_api_key: str | None = None
    locationiq_api_key: str | None = None
    openaq_api_key: str | None = None
    copernicus_client_id: str | None = None
    copernicus_client_secret: str | None = None
    copernicus_token_url: str = "https://identity.dataspace.copernicus.eu/auth/realms/CDSE/protocol/openid-connect/token"
    copernicus_base_url: str = "https://sh.dataspace.copernicus.eu"
    cors_origins: str = ""


settings = Settings()
