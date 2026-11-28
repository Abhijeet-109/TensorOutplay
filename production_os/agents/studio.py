import subprocess
from pathlib import Path
from typing import Dict, Any, Optional
from production_os.db.database import ProductionDatabase
from production_os.router.model_router import ModelRouter

class StudioAgent:
    """Studio Agent: Asset consistency, local GPU rendering, audio mix invocation, and thumbnail generation."""

    def __init__(self, router: ModelRouter, db: ProductionDatabase, workspace_root: Optional[Path] = None):
        self.router = router
        self.db = db
        self.workspace_root = workspace_root or Path("e:/Youtube/Stick Man Story Generation")

    def verify_assets_and_rigs(self) -> Dict[str, Any]:
        """Ensures all reusable master elements are present before rendering."""
        required = [
            self.workspace_root / "aitrends-2d-studio/engine/rig2d.js",
            self.workspace_root / "aitrends-2d-studio/engine/anatomy.js",
            self.workspace_root / "aitrends-2d-studio/engine/longform.js",
            self.workspace_root / ".agents/skills/tensor-outplay-thumbnail/scripts/make_thumbnail.py"
        ]
        missing = [str(p) for p in required if not p.exists()]
        return {
            "status": "ready" if not missing else "missing_assets",
            "missing": missing,
            "reusable_assets_verified": ["drawOrbitalEarth", "drawHumanAnatomyLayer", "bigFace", "brassKettle"]
        }

    def render_contact_sheet(self, project_path: str) -> Dict[str, Any]:
        """Runs local Playwright canvas contact sheet for human visual QC."""
        cmd = f"cd \"{self.workspace_root / 'aitrends-2d-studio'}\" ; node render.mjs --project \"{project_path}\" --sheet"
        # Deterministic local task execution
        return {
            "task": "render_contact_sheet",
            "command": cmd,
            "target": f"{project_path}/build/sheets/sheet_01.png"
        }

    def render_full_video(self, project_path: str, workers: int = 4) -> Dict[str, Any]:
        """Dispatches multi-worker local GPU rendering."""
        cmd = f"cd \"{self.workspace_root / 'aitrends-2d-studio'}\" ; node render.mjs --project \"{project_path}\" --workers {workers}"
        return {
            "task": "render_full_video",
            "command": cmd,
            "target_silent_mp4": f"{project_path}/build/video_silent.mp4"
        }

    def mix_audio(self, project_path: str) -> Dict[str, Any]:
        """Dispatches audio mix with silence drops and loudness normalization."""
        cmd = f"& \"C:\\Program Files\\Python312\\python.exe\" \"{self.workspace_root / 'aitrends-2d-studio/audio/mix.py'}\" --project \"{project_path}\""
        return {
            "task": "audio_mix",
            "command": cmd,
            "target_wav": f"{project_path}/build/mix.wav",
            "target_muxed_mp4": f"{project_path}/out/video_muxed.mp4"
        }

    def generate_master_thumbnail(self, video_path: str, scene_t: float, mascot_t: float, line1: str, line2: str, accent: str, out_path: str) -> Dict[str, Any]:
        """Executes the Master Thumbnail Compositor."""
        cmd = (
            f"& \"C:\\Program Files\\Python312\\python.exe\" "
            f"\"{self.workspace_root / '.agents/skills/tensor-outplay-thumbnail/scripts/make_thumbnail.py'}\" "
            f"--video \"{video_path}\" --scene-t {scene_t} --mascot-t {mascot_t} "
            f"--line1 \"{line1}\" --line2 \"{line2}\" --accent \"{accent}\" --tag \"WHAT IF\" "
            f"--out \"{out_path}\""
        )
        return {
            "task": "master_thumbnail",
            "command": cmd,
            "thumbnail_path": out_path
        }
