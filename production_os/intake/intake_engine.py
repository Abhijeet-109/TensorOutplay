import json
from pathlib import Path
from typing import Dict, Any, Optional
from pydantic import BaseModel
from production_os.config.env import settings

class IntakePreferences(BaseModel):
    video_format: str = "short"                 # "short" (9:16) or "longform" (16:9)
    target_duration_sec: float = 42.0           # 42-55s for Shorts, 480-720s for Long-Form
    style_preset: str = "dusk"                  # "dusk", "midnight", "golden", "neon"
    language: str = "en"
    target_audience: str = "curiosity-driven, science & dilemma enthusiasts"
    voiceover_source: str = "elevenlabs"        # "elevenlabs" or "local_clone"
    captions_enabled: bool = False              # clean editorial documentary style

class ProductionConfig(BaseModel):
    project_id: str
    raw_topic: str
    video_format: str = "short"
    target_duration_sec: float = 42.0
    style_preset: str = "dusk"
    language: str = "en"
    voiceover_source: str = "elevenlabs"
    captions_enabled: bool = False

class ProductionIntakeEngine:
    """Conversational intake module that captures user requirements, preserves learned preferences,
    and constructs validated launch configurations."""

    def __init__(self, prefs_path: Optional[Path] = None):
        self.prefs_path = prefs_path or settings.user_preferences_path
        self.prefs = self._load_preferences()

    def _load_preferences(self) -> IntakePreferences:
        if self.prefs_path.exists():
            try:
                with open(self.prefs_path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    return IntakePreferences(**data)
            except Exception:
                pass
        return IntakePreferences()

    def save_preferences(self, prefs: IntakePreferences):
        self.prefs_path.parent.mkdir(parents=True, exist_ok=True)
        with open(self.prefs_path, "w", encoding="utf-8") as f:
            json.dump(prefs.model_dump(), f, indent=2)
        self.prefs = prefs

    def generate_intake_questionnaire(self, user_topic: Optional[str] = None) -> Dict[str, Any]:
        """Returns structured questions for user intake, pre-populating known defaults."""
        return {
            "prompt": "Let's set up production for your next video! Confirm or adjust your specifications below:",
            "questions": [
                {
                    "id": "topic",
                    "question": "What is the core topic or story concept?",
                    "default": user_topic or "What if the Sun vanished?"
                },
                {
                    "id": "format",
                    "question": "Video Format:",
                    "options": ["(Recommended) 9:16 Vertical Short (35-50s)", "16:9 Landscape Long-Form (7-12 min)"],
                    "current": "9:16 Vertical Short" if self.prefs.video_format == "short" else "16:9 Landscape Long-Form"
                },
                {
                    "id": "duration",
                    "question": "Target Duration:",
                    "options": ["(Recommended) 42-48 Seconds (Paced)", "35 Seconds (Rapid-Fire)", "8-10 Minutes (Long-Form)"],
                    "current": f"{int(self.prefs.target_duration_sec)} Seconds"
                },
                {
                    "id": "style",
                    "question": "Visual Style & Palette:",
                    "options": ["(Recommended) Dusk (Dark Blue & Amber Rim)", "Midnight (Deep Charcoal)", "Neon (Cyan & Violet)"],
                    "current": self.prefs.style_preset.title()
                },
                {
                    "id": "voiceover_source",
                    "question": "Voiceover Audio Source:",
                    "options": ["(Recommended) User provides ElevenLabs MP3/WAV (Halts for audio upload)", "Draft copyable script first"],
                    "current": "User provides ElevenLabs MP3/WAV"
                }
            ]
        }

    def process_intake_submission(self, topic: str, format_choice: str = "short", duration_sec: float = 42.0, style: str = "dusk") -> Dict[str, Any]:
        """Validates submission, updates persistent user memory, and returns run parameters."""
        clean_format = "longform" if "16:9" in format_choice or "long" in format_choice.lower() else "short"
        self.prefs.video_format = clean_format
        self.prefs.target_duration_sec = duration_sec
        self.prefs.style_preset = style.lower()
        self.save_preferences(self.prefs)

        slug = "".join(c if c.isalnum() else "-" for c in topic.lower()).strip("-")[:32]
        if not slug:
            slug = "prod-video"

        return {
            "project_id": slug,
            "raw_topic": topic,
            "video_format": clean_format,
            "target_duration_sec": duration_sec,
            "style_preset": style.lower()
        }

    def validate_config(self, config: Dict[str, Any]) -> ProductionConfig:
        """Validates production configuration fields, enforcing non-empty topic, positive duration, and valid format."""
        raw_topic = (config.get("raw_topic") or "").strip()
        if not raw_topic:
            raise ValueError("Validation Error: 'raw_topic' must not be empty.")

        fmt = str(config.get("video_format", "short")).lower()
        clean_format = "longform" if ("16:9" in fmt or "long" in fmt) else "short"

        duration = float(config.get("target_duration_sec", 42.0))
        if duration <= 0:
            raise ValueError(f"Validation Error: 'target_duration_sec' must be positive, got {duration}.")

        project_id = config.get("project_id")
        if not project_id:
            slug = "".join(c if c.isalnum() else "-" for c in raw_topic.lower()).strip("-")[:32]
            project_id = slug or "prod-video"

        return ProductionConfig(
            project_id=project_id,
            raw_topic=raw_topic,
            video_format=clean_format,
            target_duration_sec=duration,
            style_preset=config.get("style_preset", self.prefs.style_preset),
            language=config.get("language", self.prefs.language),
            voiceover_source=config.get("voiceover_source", self.prefs.voiceover_source),
            captions_enabled=bool(config.get("captions_enabled", self.prefs.captions_enabled))
        )
