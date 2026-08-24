import os
from functools import lru_cache

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Environment-driven configuration. No API keys required."""

    APP_ENV: str = "development"
    HOST: str = "0.0.0.0"
    PORT: int = 8001
    VERSION: str = "1.0.0"

    # Limits (configurable per plan later)
    MAX_FILE_SIZE_MB: int = 50
    MAX_BATCH_FILES: int = 50
    MAX_IMAGE_WIDTH: int = 10000
    MAX_IMAGE_HEIGHT: int = 10000
    MAX_PIXELS: int = 40_000_000  # decompression-bomb guard (~40 MP)

    # Storage
    UPLOAD_DIR: str = "uploads"
    OUTPUT_DIR: str = "outputs"
    FILE_RETENTION_MINUTES: int = 60

    # Jobs
    MAX_CONCURRENT_JOBS: int = 4
    PROCESSING_TIMEOUT_SECONDS: int = 300

    # Rate limiting (requests per minute per IP)
    RATE_LIMIT_PER_MINUTE: int = 120

    # ── Security hardening ──────────────────────────────
    # CORS
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:5173,http://localhost:4173"

    # Trusted proxy headers (set to "true" when behind a reverse proxy)
    TRUST_PROXY_HEADERS: bool = False

    # API key auth (optional). If set, requests must include X-API-Key.
    API_KEY: str = ""
    API_KEY_HEADER: str = "X-API-Key"

    # Request body / upload hardening
    MAX_UPLOAD_FILES_PER_REQUEST: int = 50
    MAX_FORM_FIELDS: int = 30
    MAX_FORM_VALUE_LENGTH: int = 4096

    # Security headers
    SECURITY_HEADERS_ENABLED: bool = True

    # Content Security Policy for the API (JSON responses only)
    CSP_DEFAULT_SRC: str = "'none'"

    # SVG sanitization
    SANITIZE_SVG: bool = True

    # Disable interactive docs in production
    DISABLE_DOCS_IN_PROD: bool = True

    @property
    def max_file_size_bytes(self) -> int:
        return self.MAX_FILE_SIZE_MB * 1024 * 1024

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    @property
    def is_production(self) -> bool:
        return self.APP_ENV.lower() in ("production", "prod")

    def ensure_dirs(self) -> None:
        os.makedirs(self.UPLOAD_DIR, exist_ok=True)
        os.makedirs(self.OUTPUT_DIR, exist_ok=True)

    class Config:
        env_file = ".env"
        extra = "ignore"


@lru_cache
def get_settings() -> Settings:
    settings = Settings()
    settings.ensure_dirs()
    return settings