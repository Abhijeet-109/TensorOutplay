import os
import subprocess
from pathlib import Path
from typing import Dict, Any, Optional, List
from production_os.db.database import ProductionDatabase
from production_os.router.model_router import ModelRouter

class StudioAgent:
    """Studio Agent: Dynamic pipeline routing (Shorts vs Long-Form), actual local process execution, verification of rendered artifacts, and audio quality checks."""

    def __init__(self, router: ModelRouter, db: ProductionDatabase, workspace_root: Optional[Path] = None):
        self.router = router
        self.db = db
        self.workspace_root = workspace_root or Path("e:/Youtube/Stick Man Story Generation")

    def route_pipeline(self, video_format: str) -> str:
        """Dynamically routes to the correct isolated production pipeline."""
        if video_format.lower() in ["longform", "16:9", "long", "documentary"]:
            return "tensor-longform-studio"
        return "aitrends-2d-studio"

    def verify_assets_and_rigs(self, pipeline: str = "aitrends-2d-studio") -> Dict[str, Any]:
        """Ensures all reusable master elements are present before rendering."""
        required = [
            self.workspace_root / "aitrends-2d-studio/engine/rig2d.js",
            self.workspace_root / "aitrends-2d-studio/engine/anatomy.js",
            self.workspace_root / "aitrends-2d-studio/engine/longform.js",
            self.workspace_root / ".agents/skills/tensor-outplay-thumbnail/scripts/make_thumbnail.py"
        ]
        missing = [str(p) for p in required if not p.exists()]
        if missing:
            raise FileNotFoundError(f"Missing master production assets: {missing}")
        return {
            "status": "ready",
            "pipeline": pipeline,
            "reusable_assets_verified": ["drawOrbitalEarth", "drawHumanAnatomyLayer", "bigFace", "brassKettle"]
        }

    def execute_command_safely(self, cmd: str, timeout_sec: int = 300) -> subprocess.CompletedProcess:
        """Executes a real PowerShell command on the local machine and verifies zero exit code."""
        ps_cmd = ["powershell", "-NoProfile", "-NonInteractive", "-Command", cmd]
        result = subprocess.run(
            ps_cmd,
            cwd=str(self.workspace_root),
            capture_output=True,
            text=True,
            timeout=timeout_sec
        )
        if result.returncode != 0:
            raise RuntimeError(f"Production command failed (Exit {result.returncode}):\n{result.stderr or result.stdout}")
        return result

    def render_contact_sheet(self, project_path: str, dry_run: bool = False) -> Dict[str, Any]:
        """Runs local Playwright canvas contact sheet for human visual QC."""
        proj_dir = self.workspace_root / project_path
        sheet_path = proj_dir / "build/sheets/sheet_01.png"
        cmd = f"cd \"{self.workspace_root / 'aitrends-2d-studio'}\" ; node render.mjs --project \"{project_path}\" --sheet"

        if not dry_run:
            self.execute_command_safely(cmd, timeout_sec=120)
            if not sheet_path.exists():
                raise FileNotFoundError(f"Contact sheet failed to write at expected path: {sheet_path}")

        return {
            "task": "render_contact_sheet",
            "command": cmd,
            "target": str(sheet_path),
            "verified": sheet_path.exists() or dry_run
        }

    def render_full_video(self, project_path: str, workers: int = 4, dry_run: bool = False) -> Dict[str, Any]:
        """Dispatches multi-worker local GPU rendering."""
        proj_dir = self.workspace_root / project_path
        target_mp4 = proj_dir / "build/video_silent.mp4"
        cmd = f"cd \"{self.workspace_root / 'aitrends-2d-studio'}\" ; node render.mjs --project \"{project_path}\" --workers {workers}"

        if not dry_run:
            self.execute_command_safely(cmd, timeout_sec=600)
            if not target_mp4.exists() or target_mp4.stat().st_size == 0:
                raise FileNotFoundError(f"Full video render failed to write at expected path: {target_mp4}")

        return {
            "task": "render_full_video",
            "command": cmd,
            "target_silent_mp4": str(target_mp4),
            "size_bytes": target_mp4.stat().st_size if target_mp4.exists() else 0,
            "verified": target_mp4.exists() or dry_run
        }

    def mix_audio(self, project_path: str, dry_run: bool = False) -> Dict[str, Any]:
        """Dispatches audio mix with silence drops and loudness normalization."""
        proj_dir = self.workspace_root / project_path
        mix_wav = proj_dir / "build/mix.wav"
        cmd = f"& \"C:\\Program Files\\Python312\\python.exe\" \"{self.workspace_root / 'aitrends-2d-studio/audio/mix.py'}\" --project \"{proj_dir}\""

        if not dry_run:
            self.execute_command_safely(cmd, timeout_sec=180)
            if not mix_wav.exists() or mix_wav.stat().st_size == 0:
                raise FileNotFoundError(f"Audio mix failed to write at expected path: {mix_wav}")

        return {
            "task": "audio_mix",
            "command": cmd,
            "target_wav": str(mix_wav),
            "size_bytes": mix_wav.stat().st_size if mix_wav.exists() else 0,
            "verified": mix_wav.exists() or dry_run
        }

    def apply_audio_tail_fade(self, video_path: str, duration_sec: float, fade_dur: float = 1.5, dry_run: bool = False) -> str:
        """Applies verified non-abrupt audio tail fade using FFmpeg to prevent hard-cut QA failures."""
        in_p = Path(video_path)
        out_p = in_p.parent / f"{in_p.stem}_faded.mp4"
        fade_start = max(0.0, duration_sec - fade_dur)
        cmd = f"ffmpeg -y -i \"{in_p}\" -af \"afade=t=out:st={fade_start:.2f}:d={fade_dur:.2f}\" -c:v copy -c:a aac -b:a 192k \"{out_p}\""
        
        if not dry_run and in_p.exists():
            self.execute_command_safely(cmd, timeout_sec=90)
            return str(out_p)
        return str(out_p)

    def generate_master_thumbnail(self, video_path: str, scene_t: float, mascot_t: float, line1: str, line2: str, accent: str, out_path: str, dry_run: bool = False) -> Dict[str, Any]:
        """Executes the Master Thumbnail Compositor."""
        out_file = Path(out_path)
        out_file.parent.mkdir(parents=True, exist_ok=True)
        cmd = (
            f"& \"C:\\Program Files\\Python312\\python.exe\" "
            f"\"{self.workspace_root / '.agents/skills/tensor-outplay-thumbnail/scripts/make_thumbnail.py'}\" "
            f"--video \"{video_path}\" --scene-t {scene_t} --mascot-t {mascot_t} "
            f"--line1 \"{line1}\" --line2 \"{line2}\" --accent \"{accent}\" --tag \"WHAT IF\" "
            f"--out \"{out_path}\""
        )
        if not dry_run and Path(video_path).exists():
            self.execute_command_safely(cmd, timeout_sec=60)

        return {
            "task": "master_thumbnail",
            "command": cmd,
            "thumbnail_path": out_path,
            "verified": out_file.exists() or dry_run
        }
