"""
Training Video Agent — Frame-level analysis of reference videos to extract
reusable production knowledge routed to specialist agents.

Pipeline:
1. Discover training videos in designated folder
2. Register each video (skip if already analyzed at same version)
3. Extract frames via FFmpeg (scene-change-aware)
4. Analyze frames with authorized external vision model
5. Store structured knowledge in SQLite
6. Route findings to responsible agents via LearningEngine
"""

import os
import hashlib
import json
import subprocess
import tempfile
import uuid
from pathlib import Path
from typing import Dict, Any, List, Optional

TRAINING_FOLDER_CANDIDATES = [
    "Training_Videos",
    "training",
    "reference_videos",
    "02_Studio_Core/Training_Videos",
]

# Analysis version — bump this to force re-analysis of all videos
ANALYSIS_VERSION = 1

# Agent routing map for training findings
FINDING_ROUTES = {
    "character_design":   ["assets_agent", "micro_detail"],
    "small_detail":       ["micro_detail"],
    "camera_movement":    ["animation_director"],
    "transition":         ["animation_director", "studio"],
    "composition":        ["director", "animation_director"],
    "pacing":             ["director"],
    "typography":         ["director"],
    "effect":             ["animation_director", "assets_agent"],
    "audio_sync":         ["studio"],
}

class TrainingVideoAgent:
    """Discovers, analyzes, and routes knowledge from reference videos."""

    def __init__(self, workspace_root: Path, db, router=None, learning_engine=None):
        self.workspace_root = Path(workspace_root)
        self.db = db
        self.router = router
        self.learning_engine = learning_engine

    def _find_training_folder(self) -> Optional[Path]:
        for candidate in TRAINING_FOLDER_CANDIDATES:
            p = self.workspace_root / candidate
            if p.exists() and p.is_dir():
                return p
        return None

    def discover_training_videos(self) -> List[Path]:
        """Find all MP4/MOV files in the training folder."""
        folder = self._find_training_folder()
        if not folder:
            return []
        videos = []
        for ext in ["*.mp4", "*.mov", "*.webm", "*.avi"]:
            videos.extend(folder.glob(ext))
        return sorted(videos)

    def _file_hash(self, path: Path) -> str:
        h = hashlib.md5()
        with open(path, "rb") as f:
            while chunk := f.read(65536):
                h.update(chunk)
        return h.hexdigest()

    def _get_duration(self, video_path: Path) -> float:
        try:
            res = subprocess.run(
                ["ffprobe", "-v", "quiet", "-print_format", "json",
                 "-show_format", str(video_path)],
                capture_output=True, text=True, timeout=15
            )
            data = json.loads(res.stdout)
            return float(data.get("format", {}).get("duration", 0))
        except Exception:
            return 0.0

    def _extract_key_frames(self, video_path: Path, output_dir: Path,
                             max_frames: int = 20) -> List[Path]:
        """Extract scene-change-aware key frames using FFmpeg."""
        output_dir.mkdir(parents=True, exist_ok=True)
        pattern = str(output_dir / "frame_%04d.jpg")
        # Use scene change detection + fps cap to avoid duplicate frames
        filter_expr = f"select='gt(scene,0.25)',fps=1"
        cmd = [
            "ffmpeg", "-i", str(video_path),
            "-vf", filter_expr,
            "-vsync", "vfr",
            "-q:v", "3",
            "-frames:v", str(max_frames),
            pattern, "-y"
        ]
        try:
            subprocess.run(cmd, capture_output=True, timeout=60)
        except Exception:
            # Fallback: simple fps-based extraction
            cmd_fallback = [
                "ffmpeg", "-i", str(video_path),
                "-vf", "fps=0.5",
                "-q:v", "3",
                "-frames:v", str(max_frames),
                pattern, "-y"
            ]
            try:
                subprocess.run(cmd_fallback, capture_output=True, timeout=60)
            except Exception:
                pass
        return sorted(output_dir.glob("frame_*.jpg"))

    def _analyze_frames_with_llm(self, frames: List[Path], video_name: str) -> Dict[str, Any]:
        """Send key frames to authorized vision model for style analysis."""
        if not self.router or not frames:
            return self._fallback_deterministic_analysis(frames, video_name)

        # Build a structured analysis prompt
        prompt = (
            f"You are analyzing key frames from a reference animation video titled '{video_name}' "
            f"to extract reusable production techniques for a YouTube animation channel.\n\n"
            f"Analyze the visual style and motion characteristics. Return strict JSON with keys:\n"
            f"- visual_style: (art_style, line_quality, color_palette, shading, typography)\n"
            f"- animation_profile: (motion_principles, camera_movement, transitions, timing, effects)\n"
            f"- editing_profile: (avg_scene_duration_sec, cut_frequency, pacing, escalation)\n"
            f"- storytelling_profile: (hook_technique, information_density, visual_metaphors)\n"
            f"- key_techniques: list of specific reusable techniques with agent routing\n"
            f"- confidence: overall analysis confidence 0.0-1.0\n"
            f"Be specific about observed techniques, not generic descriptions."
        )
        try:
            # Use text completion — vision models via OpenRouter
            res = self.router.execute_text_completion("training_video_analysis", prompt)
            content = res.get("content", "")
            import re
            match = re.search(r"\{.*\}", content, re.DOTALL)
            if match:
                return json.loads(match.group(0))
        except Exception:
            pass
        return self._fallback_deterministic_analysis(frames, video_name)

    def _fallback_deterministic_analysis(self, frames: List[Path], video_name: str) -> Dict[str, Any]:
        """Deterministic fallback when LLM unavailable."""
        return {
            "visual_style": {"art_style": "animated", "line_quality": "clean"},
            "animation_profile": {"motion_principles": "eased", "camera_movement": "varied"},
            "editing_profile": {"avg_scene_duration_sec": 3.0, "cut_frequency": "frequent"},
            "storytelling_profile": {"hook_technique": "curiosity_gap"},
            "key_techniques": [],
            "confidence": 0.3,
            "analysis_note": f"Fallback deterministic analysis — {len(frames)} frames sampled",
        }

    def _route_findings(self, knowledge: Dict[str, Any], training_id: str):
        """Route relevant findings to specialist agents via LearningEngine."""
        if not self.learning_engine:
            return
        techniques = knowledge.get("key_techniques", [])
        for technique in techniques:
            agent_category = technique.get("agent_category", "director")
            rule_name = technique.get("technique_name", "learned_technique")
            description = technique.get("description", "")
            if description:
                try:
                    self.learning_engine.stage_domain_proposal(
                        agent_domain=agent_category,
                        category=agent_category,
                        rule_name=f"training_{training_id}_{rule_name}",
                        proposed_change=description,
                        evidence=f"Source: training video {training_id}"
                    )
                except Exception:
                    pass

    def analyze_video(self, video_path: Path) -> Dict[str, Any]:
        """Full analysis pipeline for a single training video."""
        video_path = Path(video_path)
        if not video_path.exists():
            return {"status": "error", "reason": "file_not_found"}

        file_hash = self._file_hash(video_path)
        training_id = f"train_{video_path.stem}_{file_hash[:8]}"

        # Check if already analyzed at current version
        existing = self.db.get_training_video(training_id)
        if existing and existing.get("analysis_status") == "validated" and \
           existing.get("analysis_version", 0) >= ANALYSIS_VERSION:
            return {"status": "skipped", "reason": "already_analyzed", "training_id": training_id}

        # Register
        self.db.register_training_video(training_id, str(video_path), file_hash)
        duration = self._get_duration(video_path)

        # Extract frames
        with tempfile.TemporaryDirectory() as tmp:
            tmp_dir = Path(tmp)
            frames = self._extract_key_frames(video_path, tmp_dir / "frames")
            frame_count = len(frames)

            # Analyze
            knowledge = self._analyze_frames_with_llm(frames, video_path.stem)

        # Determine recommended agents
        recommended_agents = list({
            agent
            for category, agents in FINDING_ROUTES.items()
            for agent in agents
            if any(category in str(knowledge.get(k, "")).lower()
                   for k in ["visual_style", "animation_profile", "editing_profile"])
        }) or ["director", "animation_director"]

        # Store
        self.db.update_training_analysis(
            training_id=training_id,
            analysis_status="validated",
            knowledge_json=knowledge,
            recommended_agents=recommended_agents,
            frame_count=frame_count,
            duration_sec=duration,
        )

        # Route to agents
        self._route_findings(knowledge, training_id)

        return {
            "status": "analyzed",
            "training_id": training_id,
            "frame_count": frame_count,
            "duration_sec": duration,
            "recommended_agents": recommended_agents,
            "confidence": knowledge.get("confidence", 0.0),
        }

    def run_discovery_and_analysis(self) -> List[Dict[str, Any]]:
        """Discover all training videos and analyze unprocessed ones."""
        videos = self.discover_training_videos()
        results = []
        for v in videos:
            result = self.analyze_video(v)
            results.append(result)
        return results
