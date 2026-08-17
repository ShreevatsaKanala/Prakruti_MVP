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
    weather_provider: str = "mock"
    market_provider: str = "mock"
    openweather_api_key: str | None = None
    data_gov_in_api_key: str | None = None
    weather_cache_ttl_seconds: int = 3600
    market_cache_ttl_seconds: int = 86400
    provider_http_timeout_seconds: float = 10.0
    openrouter_api_key: str | None = None
    openrouter_model: str = "google/gemma-4-26b-a4b-it:free"
    openrouter_fallback_model: str = "google/gemma-4-31b-it:free"


settings = Settings()
