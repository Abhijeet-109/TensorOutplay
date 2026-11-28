import os
from pathlib import Path
from pydantic import BaseModel, Field
from typing import Optional

# Dynamically resolve workspace root from this file's location (production_os/config/env.py -> workspace_root)
WORKSPACE_ROOT = Path(__file__).resolve().parent.parent.parent

def load_dotenv_safely(env_path: Optional[Path] = None):
    """Loads key-value pairs from .env without stomping existing system variables or logging values."""
    if env_path is None:
        env_path = WORKSPACE_ROOT / ".env"
    if not env_path.exists():
        return
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            k = k.strip()
            v = v.strip().strip("'").strip('"')
            if k and k not in os.environ:
                os.environ[k] = v

load_dotenv_safely()

class ProductionSettings(BaseModel):
    # Authorized Content-Production Model Providers
    groq_api_key: Optional[str] = Field(default_factory=lambda: os.getenv("GROQ_API_KEY"))
    openrouter_api_key: Optional[str] = Field(default_factory=lambda: os.getenv("OPENROUTER_API_KEY"))
    openai_api_key: Optional[str] = Field(default_factory=lambda: os.getenv("OPENAI_API_KEY"))
    
    # Optional audio provider
    elevenlabs_api_key: Optional[str] = Field(default_factory=lambda: os.getenv("ELEVENLABS_API_KEY"))
    
    # Social Telemetry credentials
    ig_access_token: Optional[str] = Field(default_factory=lambda: os.getenv("IG_ACCESS_TOKEN") or os.getenv("ACCESS_TOKEN_FOR_IG"))
    
    # Workspace & file paths resolved dynamically
    workspace_root: Path = Field(default_factory=lambda: WORKSPACE_ROOT)
    db_path: Path = Field(default_factory=lambda: WORKSPACE_ROOT / "production_os/db/production.db")
    checkpoints_db_path: Path = Field(default_factory=lambda: WORKSPACE_ROOT / "production_os/db/checkpoints.db")
    models_config_path: Path = Field(default_factory=lambda: WORKSPACE_ROOT / "production_os/config/models.yaml")
    user_preferences_path: Path = Field(default_factory=lambda: WORKSPACE_ROOT / "production_os/config/user_preferences.json")

settings = ProductionSettings()

def validate_startup() -> dict:
    """Validates runtime environment readiness before production tasks execute.
    Verifies workspace root, database directories, and authorized model providers.
    Never prints or leaks API keys.
    """
    issues = []
    if not settings.workspace_root.exists():
        issues.append(f"Workspace root does not exist: {settings.workspace_root}")

    has_groq = bool(settings.groq_api_key)
    has_openrouter = bool(settings.openrouter_api_key)
    has_openai = bool(settings.openai_api_key)

    if not (has_groq or has_openrouter or has_openai):
        issues.append("No authorized LLM providers configured (GROQ_API_KEY, OPENROUTER_API_KEY, or OPENAI_API_KEY required).")

    settings.db_path.parent.mkdir(parents=True, exist_ok=True)
    settings.checkpoints_db_path.parent.mkdir(parents=True, exist_ok=True)

    return {
        "status": "ready" if not issues else "blocked",
        "workspace_root": str(settings.workspace_root),
        "providers": {
            "groq": has_groq,
            "openrouter": has_openrouter,
            "openai": has_openai
        },
        "issues": issues
    }
