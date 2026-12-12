from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


DEFAULT_SECRET = "change-me-in-real-use-change-me-0123456789"


class Settings(BaseSettings):
    """Settings come from environment variables (or backend/.env)."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///./portal.db"
    jwt_secret: str = DEFAULT_SECRET
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 480
    cors_origins: str = "http://127.0.0.1:5173,http://127.0.0.1:5174,http://localhost:5173,http://localhost:5174,http://127.0.0.1:5175,http://localhost:5175"
    demo_mode: bool = False
    upload_dir: str = "./uploads"
    max_upload_mb: int = 5
    # Accounts must use this college address. Empty allows any address.
    email_domain: str = ""

    def check_secret(self) -> None:
        """A real deployment must set its own long secret. Demo mode may use the placeholder."""
        if not self.demo_mode and (self.jwt_secret == DEFAULT_SECRET or len(self.jwt_secret) < 32):
            raise RuntimeError("Set JWT_SECRET to a random value of at least 32 characters (or DEMO_MODE=true on a developer machine).")

    @property
    def cors_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
