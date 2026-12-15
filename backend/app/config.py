from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    app_name: str = "Career Intelligence System"
    debug: bool = True
    database_url: str = "postgresql+asyncpg://career_user:career_pass@localhost:5432/career_agent"
    anthropic_api_key: str = ""
    openai_api_key: str = ""
    llm_provider: str = "anthropic"
    embedding_model: str = "text-embedding-3-small"

    model_config = {"env_file": ".env", "extra": "ignore"}


@lru_cache()
def get_settings() -> Settings:
    return Settings()
