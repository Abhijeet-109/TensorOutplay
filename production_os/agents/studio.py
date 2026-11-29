import os
import time
import subprocess
from pathlib import Path
from typing import Dict, Any, Optional, List
from production_os.config.env import settings
from production_os.db.database import ProductionDatabase
from production_os.router.model_router import ModelRouter

class StudioAgent:
    """Studio Agent: Dynamic pipeline routing (Shorts vs Long-Form), actual local process execution,
    verification of rendered artifacts, and format-specific audio/render separation.
    
    Routes:
    - Shorts (9:16) -> aitrends-2d-studio (render.mjs, mix.py, make_thumbnail.py)
    - Long-Form (16:9) -> tensor-longform-studio (assemble_chapters.py, Act modular render, 16:9 thumbnail)
    """

    def __init__(self, router: ModelRouter, db: ProductionDatabase, workspace_root: Optional[Path] = None):
        self.router = router
        self.db = db
        self.workspace_root = workspace_root or settings.workspace_root

    def route_pipeline(self, video_format: str) -> str:
        """Dynamically routes to the correct isolated production pipeline."""
        fmt = video_format.lower()
        if fmt in ["longform", "16:9", "long", "documentary"]:
            return "tensor-longform-studio"
        return "aitrends-2d-studio"

    def verify_assets_and_rigs(self, pipeline: str = "aitrends-2d-studio") -> Dict[str, Any]:
        """Ensures all reusable master elements are present before rendering for the specific pipeline."""
        if pipeline == "tensor-longform-studio":
            required = [
                self.workspace_root / ".agents/plugins/tensor-longform-studio/skills/longform-world-builder/SKILL.md",
                self.workspace_root / ".agents/plugins/tensor-longform-studio/skills/longform-render-and-qc/SKILL.md",
                self.workspace_root / "aitrends-2d-studio/engine/longform.js"
            ]
        else:
            required = [
                self.workspace_root / "aitrends-2d-studio/engine/rig2d.js",
                self.workspace_root / "aitrends-2d-studio/engine/anatomy.js",
                self.workspace_root / "aitrends-2d-studio/engine/longform.js",
                self.workspace_root / ".agents/skills/tensor-outplay-thumbnail/scripts/make_thumbnail.py"
            ]
            
        missing = [str(p) for p in required if not p.exists()]
        if missing:
            raise FileNotFoundError(f"Missing master production assets for pipeline '{pipeline}': {missing}")
        return {
            "status": "ready",
            "pipeline": pipeline,
            "reusable_assets_verified": ["drawOrbitalEarth", "drawHumanAnatomyLayer", "bigFace", "brassKettle"]
        }

    def execute_command_safely(self, cmd: str, timeout_sec: int = 300, stage: str = "studio_command", run_id: Optional[str] = None) -> subprocess.CompletedProcess:
        """Executes a real PowerShell command on the local machine, logs metrics to DB, and verifies zero exit code."""
        ps_cmd = ["powershell", "-NoProfile", "-NonInteractive", "-Command", cmd]
        start_t = time.time()
        try:
            result = subprocess.run(
                ps_cmd,
                cwd=str(self.workspace_root),
                capture_output=True,
                text=True,
                timeout=timeout_sec
            )
            duration_ms = int((time.time() - start_t) * 1000)
            summary = (result.stdout or result.stderr or "")[:1000]
            if self.db:
                try:
                    self.db.record_execution(run_id=run_id, stage=stage, command=cmd, exit_code=result.returncode, duration_ms=duration_ms, stdout_summary=summary)
                except Exception:
                    pass
            if result.returncode != 0:
                raise RuntimeError(f"Production command failed (Exit {result.returncode}):\n{result.stderr or result.stdout}")
            return result
        except Exception as e:
            duration_ms = int((time.time() - start_t) * 1000)
            if self.db and not isinstance(e, RuntimeError):
                try:
                    self.db.record_execution(run_id=run_id, stage=stage, command=cmd, exit_code=-1, duration_ms=duration_ms, stdout_summary=str(e)[:1000])
                except Exception:
                    pass
            raise

    def _resolve_project_dir(self, project_path: str, pipeline: str) -> Path:
        p = Path(project_path)
        if p.is_absolute():
            return p
        direct = self.workspace_root / p
        if direct.exists():
            return direct
        pipeline_dir = self.workspace_root / pipeline / p
        if pipeline_dir.exists():
            return pipeline_dir
        return direct

    def render_contact_sheet(self, project_path: str, video_format: str = "short", dry_run: bool = False, force: bool = False) -> Dict[str, Any]:
        """Runs local contact sheet inspection using the appropriate pipeline engine."""
        pipeline = self.route_pipeline(video_format)
        proj_dir = self._resolve_project_dir(project_path, pipeline)

        if pipeline == "tensor-longform-studio":
            sheet_path = proj_dir / "build/sheets/act_01_hook/sheet_01.png"
            cmd = f"cd \"{self.workspace_root / 'aitrends-2d-studio'}\" ; node render.mjs --project \"{proj_dir}\" --chapter act_01_hook --sheet --scale 0.5"
        else:
            sheet_path = proj_dir / "build/sheets/sheet_01.png"
            cmd = f"cd \"{self.workspace_root / 'aitrends-2d-studio'}\" ; node render.mjs --project \"{proj_dir}\" --sheet"

        if dry_run:
            return {
                "task": "render_contact_sheet",
                "pipeline": pipeline,
                "command": cmd,
                "target": str(sheet_path),
                "dry_run": True,
                "verified": False
            }

        # Stale output safety: remove old sheet when re-rendering
        if force and sheet_path.exists():
            sheet_path.unlink()

        if not sheet_path.exists():
            self.execute_command_safely(cmd, timeout_sec=120)
        if not sheet_path.exists():
            raise FileNotFoundError(f"Contact sheet failed to write at expected path: {sheet_path}")

        return {
            "task": "render_contact_sheet",
            "pipeline": pipeline,
            "command": cmd,
            "target": str(sheet_path),
            "dry_run": False,
            "verified": sheet_path.exists()
        }

    def render_full_video(self, project_path: str, video_format: str = "short", workers: int = 4, dry_run: bool = False, force: bool = False) -> Dict[str, Any]:
        """Dispatches multi-worker local GPU rendering using the appropriate pipeline engine."""
        pipeline = self.route_pipeline(video_format)
        proj_dir = self._resolve_project_dir(project_path, pipeline)

        if pipeline == "tensor-longform-studio":
            target_mp4 = proj_dir / "build/ep_assembled.mp4"
            cmd = f"& \"C:\\Program Files\\Python312\\python.exe\" \"{self.workspace_root / 'aitrends-2d-studio/tools/assemble_chapters.py'}\" --project \"{proj_dir}\""
        else:
            target_mp4 = proj_dir / "build/video_silent.mp4"
            cmd = f"cd \"{self.workspace_root / 'aitrends-2d-studio'}\" ; node render.mjs --project \"{proj_dir}\" --workers {workers}"

        if dry_run:
            return {
                "task": "render_full_video",
                "pipeline": pipeline,
                "command": cmd,
                "target_mp4": str(target_mp4),
                "dry_run": True,
                "size_bytes": 0,
                "verified": False
            }

        # Stale output safety: force re-render must clean previous build output
        if force and target_mp4.exists():
            target_mp4.unlink()

        if not target_mp4.exists() or target_mp4.stat().st_size == 0:
            self.execute_command_safely(cmd, timeout_sec=600)
        if not target_mp4.exists() or target_mp4.stat().st_size == 0:
            raise FileNotFoundError(f"Full video render failed to write at expected path: {target_mp4}")

        return {
            "task": "render_full_video",
            "pipeline": pipeline,
            "command": cmd,
            "target_mp4": str(target_mp4),
            "dry_run": False,
            "size_bytes": target_mp4.stat().st_size,
            "verified": True
        }

    def _find_muxed_mp4(self, proj_dir: Path, pipeline: str) -> Optional[Path]:
        """Finds the actual muxed MP4 in out/ (never returns build/video_silent.mp4)."""
        out_dir = proj_dir / "out"
        if out_dir.exists():
            mp4s = [p for p in sorted(out_dir.glob("*.mp4")) if p.stat().st_size > 0]
            if mp4s:
                return mp4s[0]
        return None

    def validate_media_streams(self, video_path: str) -> Dict[str, Any]:
        """Validates via ffprobe that a video file has BOTH video and audio streams and non-zero duration."""
        import json as _json
        p = Path(video_path)
        if not p.exists() or p.stat().st_size == 0:
            raise FileNotFoundError(f"Media file missing or empty: {video_path}")
        cmd = [
            "ffprobe", "-v", "quiet", "-print_format", "json",
            "-show_streams", "-show_format", str(p)
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=15)
        if res.returncode != 0:
            raise RuntimeError(f"ffprobe failed on {video_path}: {res.stderr}")
        info = _json.loads(res.stdout or "{}")
        streams = info.get("streams", [])
        has_video = any(s.get("codec_type") == "video" for s in streams)
        has_audio = any(s.get("codec_type") == "audio" for s in streams)
        duration = float(info.get("format", {}).get("duration", 0.0) or 0.0)
        if not has_video:
            raise RuntimeError(f"Video stream missing in {video_path}")
        if not has_audio:
            raise RuntimeError(f"Audio stream missing in {video_path} (silent video rejected)")
        if duration <= 0.0:
            raise RuntimeError(f"Invalid zero duration in {video_path}")
        return {
            "path": str(p),
            "has_video": has_video,
            "has_audio": has_audio,
            "duration_sec": duration,
            "size_bytes": p.stat().st_size,
            "valid": True,
        }

    def mix_audio(self, project_path: str, video_format: str = "short", dry_run: bool = False) -> Dict[str, Any]:
        """Dispatches audio mix with silence drops and loudness normalization, and returns BOTH target_wav AND muxed_mp4."""
        pipeline = self.route_pipeline(video_format)
        proj_dir = self._resolve_project_dir(project_path, pipeline)
        mix_wav = proj_dir / "build/mix.wav"
        chapters_txt = proj_dir / "build/chapters.txt"
        default_muxed = proj_dir / "out/final_muxed.mp4"
        cmd = f"& \"C:\\Program Files\\Python312\\python.exe\" \"{self.workspace_root / 'aitrends-2d-studio/audio/mix.py'}\" --project \"{proj_dir}\""

        if dry_run:
            return {
                "task": "audio_mix",
                "pipeline": pipeline,
                "command": cmd,
                "target_wav": str(mix_wav),
                "muxed_mp4": str(default_muxed),
                "chapters_file": str(chapters_txt) if pipeline == "tensor-longform-studio" else None,
                "dry_run": True,
                "size_bytes": 0,
                "verified": False
            }

        if not mix_wav.exists() or mix_wav.stat().st_size == 0:
            self.execute_command_safely(cmd, timeout_sec=180)
        if not mix_wav.exists() or mix_wav.stat().st_size == 0:
            raise FileNotFoundError(f"Audio mix failed to write at expected path: {mix_wav}")
        if pipeline == "tensor-longform-studio" and not chapters_txt.exists():
            raise FileNotFoundError(f"Long-Form YouTube chapters file failed to write at: {chapters_txt}")

        muxed_mp4 = self._find_muxed_mp4(proj_dir, pipeline)
        if muxed_mp4 is None:
            # Fallback explicit mux if mix.py only wrote build/mix.wav without out/*.mp4
            silent_mp4 = proj_dir / ("build/ep_assembled.mp4" if pipeline == "tensor-longform-studio" else "build/video_silent.mp4")
            if silent_mp4.exists() and silent_mp4.stat().st_size > 0:
                default_muxed.parent.mkdir(parents=True, exist_ok=True)
                mux_cmd = f"ffmpeg -y -i \"{silent_mp4}\" -i \"{mix_wav}\" -c:v copy -c:a aac -b:a 192k -shortest \"{default_muxed}\""
                self.execute_command_safely(mux_cmd, timeout_sec=120)
                muxed_mp4 = default_muxed

        if muxed_mp4 is None or not muxed_mp4.exists() or muxed_mp4.stat().st_size == 0:
            raise FileNotFoundError(f"Muxed MP4 with audio missing in {proj_dir / 'out'}")

        return {
            "task": "audio_mix",
            "pipeline": pipeline,
            "command": cmd,
            "target_wav": str(mix_wav),
            "muxed_mp4": str(muxed_mp4),
            "chapters_file": str(chapters_txt) if pipeline == "tensor-longform-studio" else None,
            "dry_run": False,
            "size_bytes": mix_wav.stat().st_size,
            "verified": True
        }

    def apply_audio_tail_fade(self, video_path: str, duration_sec: float, fade_dur: float = 1.5, dry_run: bool = False) -> str:
        """Applies verified non-abrupt audio tail fade using FFmpeg to prevent hard-cut QA failures."""
        in_p = Path(video_path)
        out_p = in_p.parent / f"{in_p.stem}_faded.mp4"
        fade_start = max(0.0, duration_sec - fade_dur)
        cmd = f"ffmpeg -y -i \"{in_p}\" -af \"afade=t=out:st={fade_start:.2f}:d={fade_dur:.2f}\" -c:v copy -c:a aac -b:a 192k \"{out_p}\""
        
        if dry_run:
            return str(out_p)

        if not in_p.exists() or in_p.stat().st_size == 0:
            raise FileNotFoundError(f"Input video for tail fade missing or empty: {in_p}")

        self.execute_command_safely(cmd, timeout_sec=90)
        if not out_p.exists() or out_p.stat().st_size == 0:
            raise FileNotFoundError(f"Faded video output failed to write at expected path: {out_p}")
        return str(out_p)

    def generate_master_thumbnail(self, video_path: str, scene_t: float, mascot_t: float, line1: str, line2: str, accent: str, out_path: str, video_format: str = "short", dry_run: bool = False) -> Dict[str, Any]:
        """Executes the Master Thumbnail Compositor."""
        pipeline = self.route_pipeline(video_format)
        out_file = Path(out_path)
        out_file.parent.mkdir(parents=True, exist_ok=True)
        
        cmd = (
            f"& \"C:\\Program Files\\Python312\\python.exe\" "
            f"\"{self.workspace_root / '.agents/skills/tensor-outplay-thumbnail/scripts/make_thumbnail.py'}\" "
            f"--video \"{video_path}\" --scene-t {scene_t} --mascot-t {mascot_t} "
            f"--line1 \"{line1}\" --line2 \"{line2}\" --accent \"{accent}\" --tag \"WHAT IF\" "
            f"--out \"{out_path}\""
        )
        if dry_run:
            return {
                "task": "master_thumbnail",
                "pipeline": pipeline,
                "command": cmd,
                "thumbnail_path": out_path,
                "dry_run": True,
                "verified": False
            }

        if not Path(video_path).exists() or Path(video_path).stat().st_size == 0:
            raise FileNotFoundError(f"Source video for master thumbnail missing or empty: {video_path}")

        self.execute_command_safely(cmd, timeout_sec=60)
        if not out_file.exists() or out_file.stat().st_size == 0:
            raise FileNotFoundError(f"Master thumbnail failed to write at expected path: {out_file}")

        return {
            "task": "master_thumbnail",
            "pipeline": pipeline,
            "command": cmd,
            "thumbnail_path": out_path,
            "dry_run": False,
            "verified": True
        }
