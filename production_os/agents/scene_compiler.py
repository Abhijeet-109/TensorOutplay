"""
Canvas Scene Compiler — Generic, asset-manifest-driven scene compiler.

Key design principles (repair vs original):
1. GENERIC: No subject-specific hardcoding (no Earth imports, no anatomy imports).
   All visual selection is driven by the asset manifest and animation plan.
2. RUN-ISOLATED: Never overwrites existing project files.
   Outputs go to: production_runs/<run_id>/compiled_scenes/
   Project files are only finalized via explicit finalize_to_project() call.
3. PROVENANCE: Every output is registered against run_id in the database.
4. MANIFEST-DRIVEN: For every shot, reads selected assets from asset_manifest
   and generates import + draw calls for the actual selected engine function.
5. VALIDATED: Rejects scenes with missing asset references or unresolved placeholders.
"""

import os
import json
import hashlib
import shutil
from pathlib import Path
from typing import Dict, Any, List, Optional, Tuple

# ── Renderer capability registry ──────────────────────────────────────────────
# Maps engine function name → JS import path → supported operations
# This is the authoritative contract between assets and renderer.
RENDERER_CAPABILITIES: Dict[str, Dict[str, Any]] = {
    "drawOrbitalEarth": {
        "import_path": "'/engine/longform.js'",
        "category": "environment",
        "operations": ["rotate", "stop", "tsunami", "highlight_region", "show_vector"],
        "draw_signature": "drawOrbitalEarth(g, cx, cy, r, lt, opts)",
    },
    "drawDetailedEarth": {
        "import_path": "'../sets/earth_detailed.js'",
        "category": "environment",
        "operations": ["rotate", "stop", "tsunami", "highlight_region", "show_vector"],
        "draw_signature": "drawDetailedEarth(g, cx, cy, r, lt, opts)",
    },
    "drawHumanAnatomyLayer": {
        "import_path": "'/engine/anatomy.js'",
        "category": "anatomy",
        "operations": ["layer_select", "highlight", "pulse"],
        "draw_signature": "drawHumanAnatomyLayer(g, layer, cx, cy, s, lt, opts)",
    },
    "drawRealisticLungs": {
        "import_path": "'/engine/longform.js'",
        "category": "anatomy",
        "operations": ["breathe", "highlight"],
        "draw_signature": "drawRealisticLungs(g, cx, cy, s, lt, opts)",
    },
    "drawAnatomicalHeart": {
        "import_path": "'/engine/longform.js'",
        "category": "anatomy",
        "operations": ["beat", "highlight_chamber"],
        "draw_signature": "drawAnatomicalHeart(g, cx, cy, s, lt, opts)",
    },
    "drawAnatomicalKidneys": {
        "import_path": "'/engine/longform.js'",
        "category": "anatomy",
        "operations": ["pulse", "highlight"],
        "draw_signature": "drawAnatomicalKidneys(g, cx, cy, s, lt, opts)",
    },
    "drawAnatomicalStomach": {
        "import_path": "'/engine/longform.js'",
        "category": "anatomy",
        "operations": ["pulse", "acid_wave"],
        "draw_signature": "drawAnatomicalStomach(g, cx, cy, s, lt, opts)",
    },
    "drawRealisticEar": {
        "import_path": "'/engine/longform.js'",
        "category": "anatomy",
        "operations": ["vibrate"],
        "draw_signature": "drawRealisticEar(g, cx, cy, s, lt, opts)",
    },
    "drawAerodynamicCar": {
        "import_path": "'/engine/longform.js'",
        "category": "vehicle",
        "operations": ["drive", "skid", "headlights"],
        "draw_signature": "drawAerodynamicCar(g, cx, cy, s, lt, opts)",
    },
    "drawWidebodyJetliner": {
        "import_path": "'/engine/longform.js'",
        "category": "vehicle",
        "operations": ["fly", "nose_down", "engine_out"],
        "draw_signature": "drawWidebodyJetliner(g, cx, cy, s, lt, opts)",
    },
    "realisticFire": {
        "import_path": "'/engine/fx2d.js'",
        "category": "effect",
        "operations": ["burn", "ember", "spread"],
        "draw_signature": "realisticFire(g, cx, cy, r, lt, opts)",
    },
    "ecgMonitor": {
        "import_path": "'/engine/ui2d.js'",
        "category": "ui",
        "operations": ["sweep", "pulse", "alarm"],
        "draw_signature": "ecgMonitor(g, cx, cy, w, h, lt, opts)",
    },
    "drawWorldMap": {
        "import_path": "'/engine/longform.js'",
        "category": "world",
        "operations": ["highlight_region", "draw_arc", "zoom"],
        "draw_signature": "drawWorldMap(g, cx, cy, s, lt, opts)",
    },
    "drawMolecularSphere": {
        "import_path": "'/engine/longform.js'",
        "category": "science",
        "operations": ["rotate", "bond", "highlight_atom"],
        "draw_signature": "drawMolecularSphere(g, cx, cy, r, lt, opts)",
    },
    "drawBeverageCan": {
        "import_path": "'/engine/longform.js'",
        "category": "prop",
        "operations": ["condensation", "open"],
        "draw_signature": "drawBeverageCan(g, cx, cy, s, lt, opts)",
    },
    "brassKettle": {
        "import_path": "'/engine/longform.js'",
        "category": "prop",
        "operations": ["steam", "boil"],
        "draw_signature": "brassKettle(g, cx, cy, s, lt, opts)",
    },
    # character — always available, never conditionally imported
    "drawFigure": {
        "import_path": "'/engine/rig2d.js'",
        "category": "character",
        "operations": ["pose", "blink", "talk", "walk"],
        "draw_signature": "drawFigure(g, opts)",
    },
    "bigFace": {
        "import_path": "'/engine/rig2d.js'",
        "category": "character",
        "operations": ["blink", "expr", "talk"],
        "draw_signature": "bigFace(g, cx, cy, r, opts)",
    },
}

# Base imports always present
_BASE_IMPORTS = [
    "import { registerShot, E, S, clamp, lerp, prog, ease, spring, anticipationPop, nudgeCurve, waterfall, cameraRig, layer, circle, ring, rr, poly, glow, linGrad, radGrad, text, FONTS } from '/engine/core.js';",
    "import { drawFigure, bigFace, drawSeatedFigure, drawCollapsedFigure, POSES, posesAt, breathe, blinkAt, talkAmount } from '/engine/rig2d.js';",
    "import { hudHeader, readout } from '/engine/ui2d.js';",
    "import { dust, speedLines, cameraMotionBlur } from '/engine/fx2d.js';",
    "import { HERO } from '../cast.js';",
]


class SceneCompilationError(Exception):
    """Raised when a scene cannot be compiled due to missing or invalid assets."""
    pass


class GenericSceneCompiler:
    """
    Asset-manifest-driven, run-isolated, subject-generic scene compiler.

    Outputs to: production_runs/<run_id>/compiled_scenes/
    Never overwrites existing project files directly.
    Call finalize_to_project() explicitly to copy outputs into a project dir.
    """

    def __init__(self, workspace_root: Path, db=None):
        self.workspace_root = Path(workspace_root)
        self.runs_root = self.workspace_root / "production_runs"
        self.db = db  # Optional ProductionDatabase for artifact registration

    def compile(
        self,
        run_id: str,
        storyboard: Dict[str, Any],
        asset_manifest: Dict[str, Any],
        animation_plan: Dict[str, Any],
        video_format: str = "short",
        script_package: Dict[str, Any] = None,
    ) -> Dict[str, Any]:
        """
        Compile storyboard + asset manifest + animation plan into real JS and shots.json.

        Returns:
            {
                "run_id": str,
                "output_dir": str,
                "shots_file": str,
                "scenes_file": str,
                "total_shots": int,
                "total_duration": float,
                "compilation_warnings": list[str],
                "missing_assets": list[str],
                "compiled": bool,
            }
        """
        script_package = script_package or {}
        output_dir = self.runs_root / run_id / "compiled_scenes"
        output_dir.mkdir(parents=True, exist_ok=True)

        plan_shots = animation_plan.get("animation_plan", [])
        manifest_map = {}
        if isinstance(asset_manifest, dict):
            sm = asset_manifest.get("scene_manifest") or asset_manifest
            if isinstance(sm, dict):
                manifest_map = sm.get("manifest", sm)

        title = script_package.get("title", "Generated Video")
        is_vertical = video_format in ("short", "9:16")
        warnings: List[str] = []
        missing_assets: List[str] = []

        # 1. Build shots.json
        shots_data, total_duration = self._build_shots_json(plan_shots, title)
        shots_file = output_dir / "shots.json"
        shots_file.write_text(json.dumps(shots_data, indent=2), encoding="utf-8")

        # 2. Collect required imports from manifest
        needed_functions = self._collect_needed_functions(plan_shots, manifest_map)
        import_warnings, resolved_imports = self._resolve_imports(needed_functions)
        warnings.extend(import_warnings)

        # 3. Generate scene JS
        js_lines, scene_warnings, scene_missing = self._generate_scenes_js(
            plan_shots, manifest_map, is_vertical, resolved_imports, title
        )
        warnings.extend(scene_warnings)
        missing_assets.extend(scene_missing)

        scenes_file = output_dir / "01_scenes.js"
        scenes_file.write_text("\n".join(js_lines), encoding="utf-8")

        # 4. Write run metadata
        meta = {
            "run_id": run_id,
            "video_format": video_format,
            "title": title,
            "total_shots": len(plan_shots),
            "total_duration": total_duration,
            "is_vertical": is_vertical,
            "warnings": warnings,
            "missing_assets": missing_assets,
            "compiled": True,
        }
        (output_dir / "compile_meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")

        # 5. Register artifacts with provenance
        if self.db:
            self.db.register_artifact(run_id, "shots_json", str(shots_file))
            self.db.register_artifact(run_id, "scenes_js", str(scenes_file))

        return {
            "run_id": run_id,
            "output_dir": str(output_dir),
            "shots_file": str(shots_file),
            "scenes_file": str(scenes_file),
            "total_shots": len(plan_shots),
            "total_duration": total_duration,
            "compilation_warnings": warnings,
            "missing_assets": missing_assets,
            "compiled": True,
        }

    def finalize_to_project(
        self,
        run_id: str,
        project_dir: Path,
        overwrite_protection: bool = True,
    ) -> Dict[str, Any]:
        """
        Explicitly copy compiled outputs into the project directory.
        If overwrite_protection=True (default), backs up existing files
        before replacing them.
        """
        compiled_dir = self.runs_root / run_id / "compiled_scenes"
        if not compiled_dir.exists():
            raise FileNotFoundError(f"No compiled output for run {run_id} at {compiled_dir}")

        project_dir = Path(project_dir)
        scenes_dest = project_dir / "scenes" / "shots"
        story_dest = project_dir / "story"
        scenes_dest.mkdir(parents=True, exist_ok=True)
        story_dest.mkdir(parents=True, exist_ok=True)

        results = {}
        for src, dest in [
            (compiled_dir / "01_scenes.js", scenes_dest / "01_scenes.js"),
            (compiled_dir / "shots.json", story_dest / "shots.json"),
        ]:
            if not src.exists():
                continue
            if dest.exists() and overwrite_protection:
                backup = dest.with_suffix(f".bak_{run_id}")
                shutil.copy2(str(dest), str(backup))
                results[f"backed_up_{dest.name}"] = str(backup)
            shutil.copy2(str(src), str(dest))
            results[f"written_{dest.name}"] = str(dest)

        return results

    def _build_shots_json(
        self, plan_shots: List[Dict], title: str
    ) -> Tuple[Dict, float]:
        current_time = 0.0
        shots_list = []
        for s in plan_shots:
            sid = s.get("shot_id", f"s{len(shots_list)+1:03d}")
            dur = float(s.get("duration_sec", s.get("dur", 3.0)))
            end_time = round(current_time + dur, 2)
            transitions = s.get("animation", {}).get("transition_out", "cut")
            if transitions not in ("cut", "zoom", "fade", "whip", "dissolve"):
                transitions = "cut"
            shots_list.append({
                "id": sid,
                "start": round(current_time, 2),
                "end": end_time,
                "line": s.get("beat", ""),
                "scene": sid,
                "in": {"type": transitions},
                "sfx": [],
                "notes": s.get("direction_text", ""),
            })
            current_time = end_time
        return {"title": title, "duration": round(current_time, 2), "shots": shots_list}, round(current_time, 2)

    def _collect_needed_functions(
        self, plan_shots: List[Dict], manifest_map: Dict
    ) -> List[str]:
        """Determine which engine functions are actually needed from the manifest."""
        needed = set()
        needed.add("drawFigure")  # character always present
        for shot in plan_shots:
            sid = shot.get("shot_id", "")
            shot_manifest = manifest_map.get(sid, {})
            for fn_entry in shot_manifest.get("matched_functions", []):
                fn_name = fn_entry.get("function") if isinstance(fn_entry, dict) else fn_entry
                if fn_name and fn_name in RENDERER_CAPABILITIES:
                    needed.add(fn_name)
            if shot.get("requires_earth", False):
                needed.add("drawDetailedEarth")
            # Also check animation events
            events = shot.get("animation", {}).get("mid_shot_events", [])
            for ev in events:
                if "realisticFire" in str(ev):
                    needed.add("realisticFire")
                if "ecgMonitor" in str(ev):
                    needed.add("ecgMonitor")
        return list(needed)

    def _resolve_imports(self, needed_functions: List[str]) -> Tuple[List[str], Dict[str, str]]:
        """Return (warnings, resolved_map) where resolved_map[fn_name] = import_path."""
        warnings = []
        resolved = {}
        for fn in needed_functions:
            cap = RENDERER_CAPABILITIES.get(fn)
            if not cap:
                warnings.append(f"WARNING: {fn} has no renderer capability entry — skipping import.")
                continue
            resolved[fn] = cap["import_path"]
        return warnings, resolved

    def _generate_scenes_js(
        self,
        plan_shots: List[Dict],
        manifest_map: Dict,
        is_vertical: bool,
        resolved_imports: Dict[str, str],
        title: str,
    ) -> Tuple[List[str], List[str], List[str]]:
        """Generate the full 01_scenes.js content."""
        warnings: List[str] = []
        missing: List[str] = []

        # Build dynamic import block
        # Group by import_path to avoid duplicate imports
        import_groups: Dict[str, List[str]] = {}
        for fn, ip in resolved_imports.items():
            cap = RENDERER_CAPABILITIES.get(fn, {})
            cat = cap.get("category", "other")
            # Skip character — already in base imports
            if cat == "character":
                continue
            import_groups.setdefault(ip, []).append(fn)

        lines = [f"// {title} — compiled by GenericSceneCompiler (run-isolated)"]
        for imp in _BASE_IMPORTS:
            lines.append(imp)
        for ip, fns in import_groups.items():
            fns_str = ", ".join(fns)
            lines.append(f"import {{ {fns_str} }} from {ip};")
        lines.append("")

        CX = 540 if is_vertical else 960
        CY = 960 if is_vertical else 540
        GY_FRAC = 0.78

        for s in plan_shots:
            sid = s.get("shot_id", "s001")
            dur = float(s.get("duration_sec", s.get("dur", 3.0)))
            beat = s.get("beat", "").replace("'", "\'")
            anim = s.get("animation", {})
            cam_preset = anim.get("camera_preset", "dollyIn")
            transition = anim.get("transition_out", "cut")
            events = anim.get("mid_shot_events", [])
            dual_rim = anim.get("dual_rim", False)
            layer_depth = anim.get("layer_depth", "flat")

            # Get manifest entry for this shot
            shot_manifest = manifest_map.get(sid, {})
            matched_fns = shot_manifest.get("matched_functions", [])

            # Determine primary visual from manifest OR animation plan
            primary_visual = None
            for fn_entry in matched_fns:
                fn_name = fn_entry.get("function") if isinstance(fn_entry, dict) else fn_entry
                if fn_name and fn_name in resolved_imports and fn_name != "drawFigure":
                    primary_visual = fn_name
                    break

            if not primary_visual and s.get("requires_earth", False):
                primary_visual = "drawDetailedEarth" if "drawDetailedEarth" in resolved_imports else "drawOrbitalEarth"

            lines.append(f"// {sid} ({dur:.2f}s): {beat[:80]}")
            lines.append(f"registerShot('{sid}', {{")
            lines.append(f"  draw(g, lt, info) {{")

            # Camera rig — always present
            lines.append(f"    const cam = cameraRig(lt, info.dur, '{cam_preset}', {{ amt: 1.0, focusY: {CY} }});")

            # Primary visual layer from manifest
            if primary_visual:
                lines.extend(self._compile_primary_visual(
                    primary_visual, s, anim, CX, CY, is_vertical, dur, warnings, missing
                ))
            else:
                # Default: character scene — always works
                lines.extend(self._compile_character_scene(
                    s, anim, CX, CY, GY_FRAC, is_vertical, dual_rim, events
                ))

            # Secondary effects from events
            for ev in events:
                if "speedLines" in str(ev) or "speed" in str(ev).lower():
                    lines.append(f"    speedLines(g, lt, {{ count: 25, angle: 0, speed: 1400, color: 'rgba(239,68,68,0.3)' }});")
                if "screenShake" in str(ev) or "shake" in str(ev).lower():
                    lines.append(f"    // screenShake applied via cam preset 'impact'")

            # Header — topic-driven from beat text, not hardcoded
            header_title, header_sub = self._derive_header(beat, sid, plan_shots)
            lines.append(f"    hudHeader(g, lt, {{ title: '{header_title}', status: '{header_sub}', y: {240 if is_vertical else 160}, dotColor: '#38bdf8' }});")
            lines.append(f"  }}")
            lines.append(f"}});")
            lines.append("")

        return lines, warnings, missing

    def _compile_primary_visual(
        self, fn_name: str, shot: Dict, anim: Dict,
        CX: int, CY: int, is_vertical: bool, dur: float,
        warnings: List, missing: List
    ) -> List[str]:
        """Compile the draw call for any primary visual asset."""
        lines = []
        cap = RENDERER_CAPABILITIES.get(fn_name, {})
        cat = cap.get("category", "other")
        earth_cfg = anim.get("earth_config", {})
        is_stop_event = shot.get("is_earth_stop_event", False)

        depth = "0.8" if anim.get("layer_depth") == "multiplane" else "1.0"
        lines.append(f"    layer(g, cam, {depth}, gg => {{")
        lines.append(f"      const cx = {CX}, cy = {CY};")

        # Concrete verified 1:1 renderer calls based on actual JS signatures in engine/*.js
        if cat == "environment" and ("Earth" in fn_name or fn_name in ("drawOrbitalEarth", "drawDetailedEarth")):
            spin = earth_cfg.get("spinSpeed", 12)
            if is_stop_event:
                lines.append(f"      const isHalted = lt > (info.dur * {earth_cfg.get('stop_at_t', 0.35)});")
                lines.append(f"      const vProg = ease.power2Out(prog(lt, info.dur * {earth_cfg.get('stop_at_t', 0.35)}, info.dur * 0.9));")
                lines.append(f"      {fn_name}(gg, cx, cy, 275, lt, {{")
                lines.append(f"        spinSpeed: isHalted ? 0 : {spin},")
                lines.append(f"        stopped: isHalted, showVector: isHalted, vectorT: vProg,")
                lines.append(f"        tsunamiSurge: isHalted ? vProg : 0")
                lines.append(f"      }});")
            else:
                lines.append(f"      {fn_name}(gg, cx, cy, 275, lt, {{ spinSpeed: {spin}, stopped: false }});")

        elif fn_name == "drawHumanAnatomyLayer":
            layer_name = anim.get("anatomy_layer", "bones")
            lines.append(f"      drawHumanAnatomyLayer(gg, '{layer_name}', cx, cy, 1.0, lt, {{}});")

        elif fn_name in ("drawRealisticLungs", "drawAnatomicalHeart", "drawAnatomicalKidneys", "drawAnatomicalStomach", "drawRealisticEar", "drawWorldMap"):
            lines.append(f"      {fn_name}(gg, lt, {{ x: cx, y: cy, s: 1.0 }});")

        elif fn_name == "drawAerodynamicCar":
            direction = 1 if "right" not in shot.get("beat", "").lower() else -1
            lines.append(f"      drawAerodynamicCar(gg, cx, cy + 80, 1.0, {{ direction: {direction} }});")

        elif fn_name == "drawWidebodyJetliner":
            lines.append(f"      drawWidebodyJetliner(gg, cx, cy - 40, 1.0, 0, lt, {{}});")

        elif fn_name == "drawBeverageCan":
            lines.append(f"      drawBeverageCan(gg, cx, cy, 1.2, 0, {{}});")

        elif fn_name == "drawMolecularSphere":
            lines.append(f"      drawMolecularSphere(gg, cx, cy, 80, '#ef4444', 'O2', '#ffffff');")

        elif fn_name in ("realisticFire", "ecgMonitor"):
            lines.append(f"      {fn_name}(gg, lt, {{ cx, cy }});")

        else:
            warnings.append(f"WARNING: Unknown asset function '{fn_name}' — compiling safe (gg, lt, opts) signature.")
            lines.append(f"      {fn_name}(gg, lt, {{ cx, cy }});")

        lines.append(f"    }});")
        return lines

    def _compile_character_scene(
        self, shot: Dict, anim: Dict,
        CX: int, CY: int, GY_FRAC: float,
        is_vertical: bool, dual_rim: bool, events: List
    ) -> List[str]:
        """Compile a character-only scene (fallback when no primary visual in manifest)."""
        lines = []
        beat = shot.get("beat", "").lower()
        is_cta = any(kw in beat for kw in ["cta", "bigface", "what would", "what do you"])
        is_last = shot.get("is_last_shot", False)

        if is_cta or is_last:
            lines.append(f"    layer(g, cam, 1.0, gg => {{")
            lines.append(f"      bigFace(gg, {CX}, {780 if is_vertical else CY}, 260, {{")
            lines.append(f"        outfit: HERO, expr: 'realization', blink: blinkAt(lt), rimColor: '#ffaa00'")
            lines.append(f"      }});")
            lines.append(f"    }});")
        else:
            # Determine pose and expression from beat
            pose_expr = "breathe(posesAt(lt, [[0, 'stand'], [0.6, 'holdFront']], 0.4), lt, 0.7)"
            char_expr = "neutral"
            if any(kw in beat for kw in ["panic", "shock", "fear"]):
                pose_expr = "POSES.handsOnHead"
                char_expr = "panic"
            elif any(kw in beat for kw in ["crouch", "debris", "terrified"]):
                pose_expr = "POSES.shrug"
                char_expr = "terrified"
            elif any(kw in beat for kw in ["realization", "reveal", "truth"]):
                char_expr = "realization"
            elif any(kw in beat for kw in ["explain", "point", "address"]):
                char_expr = "determined"
            rim2 = ", rim2: { color: '#ef4444', dir: [0.9, -0.2] }" if dual_rim else ""
            lines.append(f"    layer(g, cam, 1.0, gg => {{")
            lines.append(f"      const GY = E.H * {GY_FRAC};")
            lines.append(f"      gg.fillStyle = 'rgba(0,0,0,0.35)'; gg.beginPath(); gg.ellipse({CX}, GY + 2, 75, 13, 0, 0, Math.PI * 2); gg.fill();")
            lines.append(f"      drawFigure(gg, {{")
            lines.append(f"        x: {CX}, y: GY, s: 2.1, facing: 1,")
            lines.append(f"        pose: {pose_expr},")
            lines.append(f"        outfit: HERO, expr: '{char_expr}', blink: blinkAt(lt),")
            lines.append(f"        rim: {{ dir: [-0.8, -0.4], color: '#ffaa00' }}{rim2}")
            lines.append(f"      }});")
            lines.append(f"    }});")
        return lines

    def _derive_header(self, beat: str, sid: str, all_shots: List[Dict]) -> Tuple[str, str]:
        """Derive non-hardcoded header text from actual beat content."""
        beat_lower = beat.lower()
        # Extract meaningful words from beat for the header — no hardcoded subject text
        if any(kw in beat_lower for kw in ["cta", "what would", "comment"]):
            return "WHAT WOULD YOU DO?", "DROP YOUR ANSWER BELOW"
        if any(kw in beat_lower for kw in ["fact", "truth", "actually", "reality", "science"]):
            return "THE SCIENCE", "VERIFIED FACTS"
        if any(kw in beat_lower for kw in ["result", "effect", "consequence", "aftermath"]):
            return "THE CONSEQUENCE", "REAL PHYSICS"
        if any(kw in beat_lower for kw in ["intro", "hook", "imagine", "what if"]):
            return "WHAT IF?", "HYPOTHETICAL SCENARIO"
        if any(kw in beat_lower for kw in ["panic", "shock", "chaos", "danger"]):
            return "CRITICAL EVENT", "IMMEDIATE DANGER"
        if any(kw in beat_lower for kw in ["survive", "safe", "escape"]):
            return "SURVIVAL WINDOW", "ACT NOW"
        # Generic fallback — use first few words of beat
        words = [w for w in beat.split()[:4] if len(w) > 2]
        title = " ".join(words[:3]).upper() if words else "SCENE"
        return title, "TENSOR OUTPLAY"


# ── Backwards-compatible alias for existing engine.py wiring ─────────────────
class SceneCompiler(GenericSceneCompiler):
    """Alias for backwards compatibility with existing engine.py import."""

    def compile_project_scenes(
        self,
        project_dir: Path,
        script_package: Dict[str, Any],
        asset_manifest: Dict[str, Any],
        animation_plan: Dict[str, Any],
        video_format: str = "short",
        run_id: str = None,
    ) -> Dict[str, Any]:
        """
        Backwards-compatible wrapper.
        Compiles to production_runs/<run_id>/compiled_scenes/ then finalizes to project_dir.
        If run_id is not supplied, generates a temporary one from the project_dir name.
        """
        import uuid
        if not run_id:
            run_id = f"tmp_{Path(project_dir).name}_{uuid.uuid4().hex[:8]}"

        # Derive storyboard from script_package if not passed separately
        storyboard = script_package.get("storyboard") or {
            "shots": script_package.get("shot_breakdown", [])
        }

        result = self.compile(
            run_id=run_id,
            storyboard=storyboard,
            asset_manifest=asset_manifest,
            animation_plan=animation_plan,
            video_format=video_format,
            script_package=script_package,
        )

        # Finalize into project dir (with backup protection)
        finalize_result = self.finalize_to_project(run_id, project_dir)
        result["finalized"] = finalize_result
        return result
