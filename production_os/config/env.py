import os
from pathlib import Path
from pydantic import BaseModel, Field
from typing import Optional

def load_dotenv_safely(env_path: Optional[Path] = None):
    """Loads key-value pairs from .env without stomping existing system variables."""
    if env_path is None:
        env_path = Path("e:/Youtube/Stick Man Story Generation/.env")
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
    openai_api_key: Optional[str] = Field(default_factory=lambda: os.getenv("OPENAI_API_KEY"))
    anthropic_api_key: Optional[str] = Field(default_factory=lambda: os.getenv("ANTHROPIC_API_KEY"))
    gemini_api_key: Optional[str] = Field(default_factory=lambda: os.getenv("GEMINI_API_KEY"))
    openrouter_api_key: Optional[str] = Field(default_factory=lambda: os.getenv("OPENROUTER_API_KEY"))
    xai_api_key: Optional[str] = Field(default_factory=lambda: os.getenv("XAI_API_KEY"))
    elevenlabs_api_key: Optional[str] = Field(default_factory=lambda: os.getenv("ELEVENLABS_API_KEY"))
    
    # Telemetry
    ig_access_token: Optional[str] = Field(default_factory=lambda: os.getenv("IG_ACCESS_TOKEN") or os.getenv("ACCESS_TOKEN_FOR_IG"))
    
    # Workspace paths
    workspace_root: Path = Field(default_factory=lambda: Path("e:/Youtube/Stick Man Story Generation"))
    db_path: Path = Field(default_factory=lambda: Path("e:/Youtube/Stick Man Story Generation/production_os/db/production.db"))
    models_config_path: Path = Field(default_factory=lambda: Path("e:/Youtube/Stick Man Story Generation/production_os/config/models.yaml"))

settings = ProductionSettings()
