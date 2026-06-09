import json
from functools import lru_cache

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = Field(min_length=1)
    cors_origins: list[str] = Field(default_factory=lambda: ["http://localhost:3000"])

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: object) -> list[str]:
        if isinstance(value, str):
            parsed = json.loads(value)
            if not isinstance(parsed, list):
                raise ValueError(
                    "CORS_ORIGINS must be a JSON array string or a Python list of strings"
                )
            return [str(origin) for origin in parsed]
        if isinstance(value, list):
            return [str(origin) for origin in value]
        raise ValueError("CORS_ORIGINS must be a JSON array string or a Python list of strings")


@lru_cache
def get_settings() -> Settings:
    return Settings()
