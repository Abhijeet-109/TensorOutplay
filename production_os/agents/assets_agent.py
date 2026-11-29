"""
Assets Agent — deterministic filesystem scan, SQLite indexing, reuse detection,
and per-scene manifest generation. No LLM calls for any of this.
"""

import os
import re
import json
import hashlib
import sqlite3
from pathlib import Path
from typing import Dict, Any, List, Optional, Tuple

# ---------------------------------------------------------------------------
# Known canonical engine functions that ARE reusable components
# ---------------------------------------------------------------------------
KNOWN_ENGINE_FUNCTIONS = {
    # Earth
    "drawOrbitalEarth": {
        "file": "aitrends-2d-studio/engine/longform.js",
        "type": "earth_globe",
        "tags": ["earth", "globe", "d3-geo", "orbital", "biomes", "night-lights", "terminator"],
        "supports_rotation": True,
        "supports_stopped": True,
        "quality": "micro-detailed",
        "mandatory": True,
        "note": "MANDATORY for all Earth visuals. Crude flat globes are banned (MANDATORY_DETAILED_D3_GEO_EARTH rule).",
    },
    "drawDetailedEarth": {
        "file": "aitrends-2d-studio/projects/earth-stops-5s/scenes/sets/earth_detailed.js",
        "type": "earth_globe",
        "tags": ["earth", "globe", "d3-geo", "stopped", "tsunami", "vector"],
        "supports_rotation": True,
        "supports_stopped": True,
        "quality": "micro-detailed",
        "mandatory": True,
        "note": "Project-local copy from earth-stops-5s. Wraps drawOrbitalEarth with extra options.",
    },
    # Anatomy
    "drawHumanAnatomyLayer": {
        "file": "aitrends-2d-studio/engine/anatomy.js",
        "type": "anatomy",
        "tags": ["anatomy", "body", "human", "veins", "bones", "organs", "muscles", "xray"],
        "quality": "8-layer-vitruvian",
    },
    "drawRealisticEar": {
        "file": "aitrends-2d-studio/engine/longform.js",
        "type": "anatomy",
        "tags": ["ear", "anatomy", "cochlea", "ossicles", "tympanic"],
    },
    "drawRealisticLungs": {
        "file": "aitrends-2d-studio/engine/longform.js",
        "type": "anatomy",
        "tags": ["lungs", "anatomy", "bronchial", "alveolar"],
    },
    "drawAnatomicalHeart": {
        "file": "aitrends-2d-studio/engine/longform.js",
        "type": "anatomy",
        "tags": ["heart", "cardiac", "anatomy", "coronary"],
    },
    "drawAnatomicalKidneys": {
        "file": "aitrends-2d-studio/engine/longform.js",
        "type": "anatomy",
        "tags": ["kidneys", "anatomy", "renal"],
    },
    "drawAnatomicalStomach": {
        "file": "aitrends-2d-studio/engine/longform.js",
        "type": "anatomy",
        "tags": ["stomach", "anatomy", "gastric"],
    },
    # Character
    "drawFigure": {
        "file": "aitrends-2d-studio/engine/rig2d.js",
        "type": "character",
        "tags": ["character", "figure", "hero", "mc", "rig", "hoodie"],
        "note": "Locked MC: dark ink #0e0b12, royal-blue hoodie #1e56a0, amber rim #ffaa00.",
    },
    "bigFace": {
        "file": "aitrends-2d-studio/engine/rig2d.js",
        "type": "character",
        "tags": ["character", "close-up", "face", "bigface", "reaction"],
        "api": "bigFace(g, cx, cy, r, opts) — 4 positional args + options object",
    },
    "drawSeatedFigure": {
        "file": "aitrends-2d-studio/engine/rig2d.js",
        "type": "character",
        "tags": ["character", "seated", "desk", "chair"],
    },
    "drawCollapsedFigure": {
        "file": "aitrends-2d-studio/engine/rig2d.js",
        "type": "character",
        "tags": ["character", "fallen", "unconscious", "collapsed"],
    },
    # Fire
    "realisticFire": {
        "file": "aitrends-2d-studio/engine/fx2d.js",
        "type": "effect",
        "tags": ["fire", "flame", "ember", "explosion", "volcanic", "lava"],
        "note": "Multi-layer ember tongues + sparks. Flat ovals/circles for fire are banned.",
    },
    # Vehicles
    "drawAerodynamicCar": {
        "file": "aitrends-2d-studio/engine/longform.js",
        "type": "vehicle",
        "tags": ["car", "vehicle", "automobile"],
    },
    "drawWidebodyJetliner": {
        "file": "aitrends-2d-studio/engine/longform.js",
        "type": "vehicle",
        "tags": ["aircraft", "plane", "jet", "airline"],
    },
    # UI
    "ecgMonitor": {
        "file": "aitrends-2d-studio/engine/ui2d.js",
        "type": "ui",
        "tags": ["ecg", "monitor", "medical", "heartbeat", "telemetry"],
    },
    # Props
    "brassKettle": {
        "file": "aitrends-2d-studio/engine/longform.js",
        "type": "prop",
        "tags": ["kettle", "kitchen", "prop"],
    },
    "drawBeverageCan": {
        "file": "aitrends-2d-studio/engine/longform.js",
        "type": "prop",
        "tags": ["can", "beverage", "drink", "energy-drink"],
    },
    # Camera
    "cameraRig": {
        "file": "aitrends-2d-studio/engine/player.js",
        "type": "camera",
        "tags": ["camera", "dolly", "pan", "motion", "depth"],
        "note": "Required for every scene. No static camera frames allowed.",
    },
    # World
    "drawWorldMap": {
        "file": "aitrends-2d-studio/engine/longform.js",
        "type": "world",
        "tags": ["world", "map", "geography", "d3-geo", "global"],
    },
    # Molecular
    "drawMolecularSphere": {
        "file": "aitrends-2d-studio/engine/longform.js",
        "type": "science",
        "tags": ["molecule", "atom", "chemistry", "science", "3d"],
    },
}

# Scene requirement keywords → function tags to match against
SCENE_REQUIREMENT_KEYWORDS = {
    "earth": ["earth", "globe", "planet", "rotation", "spin", "world"],
    "anatomy": ["body", "anatomy", "organ", "vein", "artery", "heart", "lung", "kidney", "stomach", "ear", "bone", "muscle"],
    "character": ["character", "mc", "hero", "figure", "person", "human", "guy"],
    "fire": ["fire", "flame", "explosion", "volcanic", "lava", "burning"],
    "vehicle": ["car", "vehicle", "aircraft", "plane", "jet"],
    "medical_ui": ["ecg", "monitor", "heart rate", "pulse", "telemetry", "medical"],
    "camera": ["camera", "dolly", "motion", "pan", "zoom"],
    "world_map": ["world map", "global", "countries", "geography"],
    "molecule": ["molecule", "atom", "chemistry", "co2", "o2", "gas"],
    "bigface": ["close-up", "reaction", "bigface", "face", "cta", "ending"],
}


class AssetsAgent:
    """
    Deterministic asset discovery and scene manifest generation.
    Zero LLM calls. All operations are local filesystem + SQLite.
    """

    def __init__(self, workspace_root: Path, db_path: Optional[Path] = None):
        self.workspace_root = Path(workspace_root)
        self.db_path = db_path or (workspace_root / "production_os" / "db" / "production.db")

    # ------------------------------------------------------------------
    # 1. Engine function registry (deterministic, zero LLM)
    # ------------------------------------------------------------------
    def get_engine_registry(self) -> Dict[str, Any]:
        """
        Returns the full registry of known engine functions with their file locations
        and capabilities. Verifies which files actually exist on disk.
        """
        registry = {}
        for fn_name, meta in KNOWN_ENGINE_FUNCTIONS.items():
            file_rel = meta.get("file", "")
            abs_path = self.workspace_root / file_rel
            registry[fn_name] = {
                **meta,
                "function_name": fn_name,
                "file_exists": abs_path.exists() if file_rel else False,
                "abs_path": str(abs_path) if file_rel else None,
            }
        return registry

    # ------------------------------------------------------------------
    # 2. Filesystem scan — project directories and media assets
    # ------------------------------------------------------------------
    def scan_project_assets(self, project_id: str) -> List[Dict[str, Any]]:
        """
        Scans the project directory for existing rendered frames, audio,
        contact sheets, thumbnails, and scene files. No LLM.
        """
        found: List[Dict[str, Any]] = []

        # Try to locate the project directory
        candidate_dirs = [
            self.workspace_root / "aitrends-2d-studio" / "projects" / project_id,
            self.workspace_root / "tensor-longform-studio" / "projects" / project_id,
            self.workspace_root / "projects" / project_id,
        ]

        project_dir: Optional[Path] = None
        for d in candidate_dirs:
            if d.exists():
                project_dir = d
                break

        if not project_dir:
            return []

        # Walk and classify files
        for f in project_dir.rglob("*"):
            if not f.is_file():
                continue
            suffix = f.suffix.lower()
            rel = str(f.relative_to(self.workspace_root))

            if suffix in {".mp4", ".webm"}:
                atype = "video"
            elif suffix in {".mp3", ".wav", ".m4a", ".aac"}:
                atype = "audio"
            elif suffix in {".png", ".jpg", ".jpeg", ".webp"}:
                atype = "image_or_frame"
            elif suffix == ".js":
                atype = "scene_script"
            elif suffix == ".json":
                atype = "data"
            elif suffix == ".md":
                atype = "documentation"
            else:
                continue

            size = f.stat().st_size
            found.append({
                "type": atype,
                "rel_path": rel,
                "abs_path": str(f),
                "size_bytes": size,
                "non_empty": size > 0,
                "filename": f.name,
            })

        return found

    def scan_exported_videos(self) -> List[Dict[str, Any]]:
        """
        Scans the 03_Content export directories for completed productions.
        Used to detect duplicate topics and reference prior completed work.
        """
        found = []
        for base_dir in [
            self.workspace_root / "03_Content" / "Short_Form" / "Exported_Videos",
            self.workspace_root / "03_Content" / "Long_Form" / "Exported_Videos",
        ]:
            if not base_dir.exists():
                continue
            for sub in base_dir.iterdir():
                if not sub.is_dir():
                    continue
                mp4_files = list(sub.glob("*.mp4"))
                thumb_files = list(sub.glob("*.png"))
                seo_files = list(sub.glob("seo_packaging.md"))
                found.append({
                    "export_slug": sub.name,
                    "abs_path": str(sub),
                    "has_video": bool(mp4_files),
                    "video_path": str(mp4_files[0]) if mp4_files else None,
                    "has_thumbnail": bool(thumb_files),
                    "thumbnail_path": str(thumb_files[0]) if thumb_files else None,
                    "has_seo": bool(seo_files),
                    "seo_path": str(seo_files[0]) if seo_files else None,
                })
        return found

    # ------------------------------------------------------------------
    # 3. Per-scene asset manifest generation (deterministic)
    # ------------------------------------------------------------------
    def build_scene_manifest(
        self,
        shot_breakdown: List[Dict[str, Any]],
        topic: str,
    ) -> Dict[str, Any]:
        """
        For every shot in the storyboard, identifies:
        - Required visual based on shot description keywords
        - Matching engine function(s) from the registry
        - Whether an existing asset is reusable
        - Whether a new asset needs to be created

        Returns a manifest dict keyed by shot_id.
        Returns engine function name, file path, and reuse/create decision.
        No LLM call.
        """
        registry = self.get_engine_registry()
        manifest: Dict[str, Any] = {}
        topic_lower = topic.lower()

        for shot in shot_breakdown:
            shot_id = shot.get("shot_id", f"s{len(manifest)+1:03d}")
            beat = (shot.get("beat") or shot.get("description") or "").lower()
            dur = shot.get("dur", 3.0)

            # Determine which engine functions are relevant to this shot
            matched_functions = []
            for fn_name, meta in registry.items():
                fn_tags = meta.get("tags", [])
                # Match by beat description keywords
                for tag in fn_tags:
                    if tag in beat or tag in topic_lower:
                        # Check if file exists on disk
                        if meta.get("file_exists", False):
                            matched_functions.append({
                                "function": fn_name,
                                "file": meta.get("abs_path"),
                                "type": meta.get("type"),
                                "quality": meta.get("quality", "standard"),
                                "reuse": True,
                                "mandatory": meta.get("mandatory", False),
                                "note": meta.get("note", ""),
                                "api": meta.get("api", ""),
                                "match_tag": tag,
                            })
                        break  # one match per function is enough

            # Flag earth requirement explicitly (critical rule)
            requires_earth = any(
                kw in beat or kw in topic_lower
                for kw in ["earth", "globe", "planet", "spin", "rotation", "world"]
            )
            if requires_earth:
                earth_fn = registry.get("drawOrbitalEarth", {})
                earth_already = any(m["function"] in ["drawOrbitalEarth", "drawDetailedEarth"] for m in matched_functions)
                if not earth_already:
                    matched_functions.insert(0, {
                        "function": "drawOrbitalEarth",
                        "file": str(self.workspace_root / "aitrends-2d-studio/engine/longform.js"),
                        "type": "earth_globe",
                        "quality": "micro-detailed",
                        "reuse": True,
                        "mandatory": True,
                        "note": "MANDATORY: Earth must rotate before stopping. Use drawOrbitalEarth with spinSpeed > 0 during pre-stop, then set stopped=true at correct frame.",
                        "api": "drawOrbitalEarth(g, cx, cy, r, t, { stopped, spinSpeed, showVector, vectorT, tsunamiSurge })",
                        "match_tag": "earth",
                    })

            # Always require camera rig for every shot
            cam_already = any(m["function"] == "cameraRig" for m in matched_functions)
            if not cam_already:
                cam_fn = registry.get("cameraRig", {})
                matched_functions.append({
                    "function": "cameraRig",
                    "file": str(self.workspace_root / "aitrends-2d-studio/engine/player.js"),
                    "type": "camera",
                    "quality": "standard",
                    "reuse": True,
                    "mandatory": True,
                    "note": "Every shot must use cameraRig(). No static camera frames allowed.",
                    "api": "cameraRig(lt, dur, preset) — presets: dollyIn, dollyOut, panLeft, panRight, handheld, impact",
                    "match_tag": "camera",
                })

            # Warn about shot duration (Shorts: no hold > 3.5s without animation beat)
            static_risk = dur > 3.5
            motion_required = static_risk

            manifest[shot_id] = {
                "shot_id": shot_id,
                "duration_sec": dur,
                "beat_description": shot.get("beat") or shot.get("description", ""),
                "matched_engine_functions": matched_functions,
                "reuse_count": len([m for m in matched_functions if m["reuse"]]),
                "create_new_assets": [],  # populated by AssetMaking agent only when reuse fails
                "requires_earth": requires_earth,
                "static_hold_risk": static_risk,
                "motion_beat_required": motion_required,
            }

        # Summary
        total_shots = len(manifest)
        reuse_total = sum(s["reuse_count"] for s in manifest.values())
        earth_shots = sum(1 for s in manifest.values() if s["requires_earth"])
        static_risk_shots = [sid for sid, s in manifest.items() if s["static_hold_risk"]]

        return {
            "manifest": manifest,
            "summary": {
                "total_shots": total_shots,
                "total_engine_function_reuses": reuse_total,
                "earth_shots": earth_shots,
                "static_hold_risk_shots": static_risk_shots,
                "earth_rule": "MANDATORY_DETAILED_D3_GEO_EARTH — drawOrbitalEarth must visibly rotate before stopping",
            }
        }

    # ------------------------------------------------------------------
    # 4. Index assets to SQLite (deterministic)
    # ------------------------------------------------------------------
    def index_project_assets_to_db(self, project_id: str, assets: List[Dict[str, Any]]):
        """
        Writes scanned asset records to the production DB assets table.
        Uses sha256 checksum for deduplication. No LLM.
        """
        conn = sqlite3.connect(str(self.db_path), timeout=30.0)
        try:
            # Ensure project row exists (upsert)
            conn.execute(
                "INSERT OR IGNORE INTO projects (id, title, type, status) VALUES (?, ?, ?, ?)",
                (project_id, project_id, "short", "draft")
            )
            for asset in assets:
                abs_p = asset.get("abs_path", "")
                sha = ""
                if abs_p and Path(abs_p).exists() and asset.get("size_bytes", 0) < 50_000_000:
                    try:
                        with open(abs_p, "rb") as f:
                            sha = hashlib.sha256(f.read()).hexdigest()[:16]
                    except Exception:
                        sha = ""
                conn.execute(
                    """INSERT OR IGNORE INTO assets (project_id, asset_type, file_path, sha256, metadata_json)
                       VALUES (?, ?, ?, ?, ?)""",
                    (
                        project_id,
                        asset.get("type", "unknown"),
                        asset.get("rel_path", abs_p),
                        sha,
                        json.dumps({"size_bytes": asset.get("size_bytes", 0), "filename": asset.get("filename", "")}),
                    )
                )
            conn.commit()
        finally:
            conn.close()

    # ------------------------------------------------------------------
    # 5. Duplicate / reuse detection
    # ------------------------------------------------------------------
    def detect_duplicate_topics(self, topic: str) -> List[str]:
        """
        Checks the exported video archive for content that may overlap
        with the proposed topic. Deterministic string matching. No LLM.
        """
        norm_topic = re.sub(r"[_-]+", " ", topic.lower())
        topic_words = set(re.sub(r"[^a-z0-9 ]", "", norm_topic).split()) - {"what", "if", "the", "a", "for", "in", "to"}
        exports = self.scan_exported_videos()
        matches = []
        for exp in exports:
            norm_slug = re.sub(r"[_-]+", " ", exp["export_slug"].lower())
            slug_words = set(re.sub(r"[^a-z0-9 ]", "", norm_slug).split())
            overlap = topic_words & slug_words
            if len(overlap) >= 2:
                matches.append(exp["export_slug"])
        return matches

    # ------------------------------------------------------------------
    # 6. Full audit report (deterministic)
    # ------------------------------------------------------------------
    def run_full_audit(
        self,
        project_id: str,
        topic: str,
        shot_breakdown: List[Dict[str, Any]],
    ) -> Dict[str, Any]:
        """
        Runs the complete deterministic asset audit:
        1. Engine registry with file verification
        2. Project asset scan
        3. Exported video duplicate check
        4. Per-scene manifest generation
        5. DB indexing
        Returns full structured report. No LLM.
        """
        registry = self.get_engine_registry()
        project_assets = self.scan_project_assets(project_id)
        duplicate_topics = self.detect_duplicate_topics(topic)
        scene_manifest = self.build_scene_manifest(shot_breakdown, topic)

        # Index to DB
        if project_assets:
            self.index_project_assets_to_db(project_id, project_assets)

        # Engine function availability summary
        available_fns = {k: v for k, v in registry.items() if v.get("file_exists")}
        missing_fns = {k: v for k, v in registry.items() if not v.get("file_exists")}

        return {
            "audit_type": "deterministic_asset_audit",
            "project_id": project_id,
            "topic": topic,
            "engine_functions": {
                "total_known": len(registry),
                "available_on_disk": len(available_fns),
                "missing": list(missing_fns.keys()),
                "registry": registry,
            },
            "project_assets_scanned": len(project_assets),
            "project_asset_list": project_assets,
            "duplicate_topic_warning": duplicate_topics,
            "scene_manifest": scene_manifest,
            "critical_rules": [
                "MANDATORY_DETAILED_D3_GEO_EARTH: Use drawOrbitalEarth — crude flat globes are banned",
                "Earth must visibly rotate (spinSpeed > 0) before stopped=true frame",
                "Every shot must use cameraRig() — no static frames",
                "bigFace() signature: bigFace(g, cx, cy, r, opts) — 4 positional args",
                "No hold > 3.5s without a motion beat in Shorts",
                "Minimum 14-18 visual beats in a 45-60s Short",
            ],
        }
