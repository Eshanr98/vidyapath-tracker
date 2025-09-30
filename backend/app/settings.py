from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    api_key: str = "changeme-super-secret"
    cors_origins: str = "*"
    tz: str = "Asia/Kolkata"
    model_config = SettingsConfigDict(env_prefix="", env_file=".env", case_sensitive=False)

settings = Settings()
