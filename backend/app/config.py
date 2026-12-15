"""
App settings, read from environment variables (or backend/.env on your laptop).

LLM_PROVIDER picks which AI service to use:
  - "groq"   -> needs GROQ_API_KEY   (free tier at console.groq.com)
  - "openai" -> needs OPENAI_API_KEY
If no key is set, CareerOS still works using rule-based analysis (no AI writing).
"""
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    llm_provider: str = "groq"

    groq_api_key: str = ""
    groq_model: str = "openai/gpt-oss-120b"

    openai_api_key: str = ""
    openai_model: str = "gpt-4o-mini"

    # Comma-separated list of websites allowed to call this API ("*" = any)
    allowed_origins: str = "*"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


@lru_cache
def get_settings() -> Settings:
    return Settings()
