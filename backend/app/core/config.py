from typing import List, Union
import os
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "Life RPG"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: str = "development"

    # Database
    DATABASE_URL: str = "postgresql+psycopg://postgres:postgres@localhost:5432/life_rpg"

    # Security & JWT
    SECRET_KEY: str = "super_secret_cryptographic_key_replace_in_production"
    JWT_SECRET: str = ""
    ALGORITHM: str = "HS256"
    JWT_ALGORITHM: str = ""
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 1 day
    JWT_EXPIRE_MINUTES: int = 0

    # CORS
    BACKEND_CORS_ORIGINS: Union[List[str], str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ]
    CORS_ORIGINS: Union[List[str], str] = ""

    @field_validator("BACKEND_CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> List[str]:
        if isinstance(v, str) and not v.startswith("["):
            return [i.strip() for i in v.split(",") if i.strip()]
        elif isinstance(v, list):
            return v
        return []

    model_config = SettingsConfigDict(
        env_file=(".env", "../.env"),
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore"
    )

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        # Harmonize environment variable aliases if provided
        if self.JWT_SECRET:
            self.SECRET_KEY = self.JWT_SECRET
        if self.JWT_ALGORITHM:
            self.ALGORITHM = self.JWT_ALGORITHM
        if self.JWT_EXPIRE_MINUTES > 0:
            self.ACCESS_TOKEN_EXPIRE_MINUTES = self.JWT_EXPIRE_MINUTES
        if self.CORS_ORIGINS:
            if isinstance(self.CORS_ORIGINS, str) and not self.CORS_ORIGINS.startswith("["):
                self.BACKEND_CORS_ORIGINS = [i.strip() for i in self.CORS_ORIGINS.split(",") if i.strip()]
            elif isinstance(self.CORS_ORIGINS, list):
                self.BACKEND_CORS_ORIGINS = self.CORS_ORIGINS


settings = Settings()
