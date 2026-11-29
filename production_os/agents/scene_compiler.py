"""
Canvas Scene Compiler — Bridges Production OS (script, asset manifest, animation plan)
to the actual JavaScript scene files and story/shots.json executed by render.mjs.

Eliminates the "Phantom Pipeline" defect by ensuring:
1. Dynamic cameraRig() presets from animation plan are written to scene code.
2. Earth rotation (spinSpeed > 0, stopped: false pre-stop, stopped: true on stop event) is compiled.
3. Character poses, expressions, contact shadows, and typography tiering are applied.
4. story/shots.json is synced with actual shot IDs, timing, and line narration.
"""

import os
import json
import re
from pathlib import Path
from typing import Dict, Any, List, Optional

class SceneCompiler:
    """Compiles structured AnimationPlan, AssetManifest, and ScriptPackage into real JavaScript canvas scene code."""

    def __init__(self, workspace_root: Path):
        self.workspace_root = Path(workspace_root)

    def compile_project_scenes(
        self,
        project_dir: Path,
        script_package: Dict[str, Any],
        asset_manifest: Dict[str, Any],
        animation_plan: Dict[str, Any],
        video_format: str = "short"
    ) -> Dict[str, Any]:
        """
        Compiles the plan into:
        1. {project_dir}/story/shots.json
        2. {project_dir}/scenes/shots/01_scenes.js
        3. {project_dir}/config.json (if missing)
        """
        project_dir = Path(project_dir)
        scenes_dir = project_dir / "scenes" / "shots"
        story_dir = project_dir / "story"
        scenes_dir.mkdir(parents=True, exist_ok=True)
        story_dir.mkdir(parents=True, exist_ok=True)

        plan_shots = animation_plan.get("animation_plan", [])
        manifest_map = (asset_manifest.get("scene_manifest") or {}).get("manifest", {})
        title = script_package.get("title", "Generated Project")
        is_vertical = video_format in ("short", "9:16")

        # 1. Build shots.json
        shots_json_data = []
        current_time = 0.0
        for s in plan_shots:
            sid = s.get("shot_id", "s001")
            dur = float(s.get("duration_sec", 3.0))
            beat = s.get("beat", "")
            end_time = round(current_time + dur, 2)
            shots_json_data.append({
                "id": sid,
                "start": round(current_time, 2),
                "end": end_time,
                "line": beat,
                "scene": sid,
                "in": {"type": s.get("animation", {}).get("transition_out", "cut") if s.get("animation", {}).get("transition_out") in ("cut", "zoom", "fade", "whip") else "cut"},
                "sfx": [],
                "notes": s.get("direction_text", "")
            })
            current_time = end_time

        shots_file = story_dir / "shots.json"
        total_duration = round(current_time, 2)
        shots_payload = {
            "title": title,
            "duration": total_duration,
            "shots": shots_json_data
        }
        shots_file.write_text(json.dumps(shots_payload, indent=2), encoding="utf-8")

        # 2. Build 01_scenes.js
        js_code = self._generate_scenes_js(plan_shots, manifest_map, is_vertical, script_package)
        scenes_file = scenes_dir / "01_scenes.js"
        scenes_file.write_text(js_code, encoding="utf-8")

        # 3. Ensure config.json exists
        config_file = project_dir / "config.json"
        if not config_file.exists():
            cfg = {
                "title": title,
                "aspect": "9:16" if is_vertical else "16:9",
                "resolution": "1080p",
                "fps": 30 if is_vertical else 24,
                "style": "dusk",
                "captions": False
            }
            config_file.write_text(json.dumps(cfg, indent=2), encoding="utf-8")

        return {
            "shots_file": str(shots_file),
            "scenes_file": str(scenes_file),
            "total_shots": len(plan_shots),
            "total_duration": total_duration,
            "compiled": True
        }

    def _generate_scenes_js(
        self,
        plan_shots: List[Dict[str, Any]],
        manifest_map: Dict[str, Any],
        is_vertical: bool,
        script_package: Dict[str, Any]
    ) -> str:
        """Generates real, executable JavaScript scene registration code."""
        lines = [
            "// Compiled by Tensor Outplay Production OS — Canvas Scene Compiler",
            "import { registerShot, E, S, clamp, lerp, prog, ease, spring, anticipationPop, cameraRig, layer, circle, ring, rr, poly, glow, linGrad, radGrad, text, FONTS } from '/engine/core.js';",
            "import { drawFigure, bigFace, POSES, posesAt, breathe, blinkAt } from '/engine/rig2d.js';",
            "import { hudHeader, readout } from '/engine/ui2d.js';",
            "import { dust, speedLines, cameraMotionBlur } from '/engine/fx2d.js';",
            "import { drawDetailedEarth } from '../sets/earth_detailed.js';",
            "import { HERO } from '../cast.js';",
            ""
        ]

        for s in plan_shots:
            sid = s.get("shot_id", "s001")
            dur = float(s.get("duration_sec", 3.0))
            anim = s.get("animation", {})
            cam_preset = anim.get("camera_preset", "dollyIn")
            requires_earth = s.get("requires_earth", False)
            is_stop_event = s.get("is_earth_stop_event", False)
            earth_cfg = anim.get("earth_config", {})
            dual_rim = anim.get("dual_rim", False)
            beat_desc = s.get("beat", "").replace("'", "\\'")

            # Header info
            header_title = "SYSTEM STATUS"
            header_sub = "ACTIVE"
            if requires_earth:
                header_title = "ROTATIONAL MOMENTUM" if not is_stop_event else "INERTIAL HALT"
                header_sub = "1,040 MPH (EASTWARD)" if not is_stop_event else "VELOCITY VECTOR ENGAGED"
            elif "panic" in beat_desc.lower() or "shock" in beat_desc.lower():
                header_title = "NEWTONIAN INERTIA"
                header_sub = "GROUND STOPS — OBJECTS RETAIN SPEED"
            elif "cta" in beat_desc.lower() or "what" in beat_desc.lower():
                header_title = "WHAT WOULD YOU DO?"
                header_sub = "CHOOSE ONE IN COMMENTS"

            lines.append(f"// {sid} ({dur:.2f}s): {beat_desc}")
            lines.append(f"registerShot('{sid}', {{")
            lines.append(f"  draw(g, lt, info) {{")
            lines.append(f"    const cam = cameraRig(lt, info.dur, '{cam_preset}', {{ amt: 1.0, focusY: 960 }});")

            if requires_earth:
                # Compile real rotating or halted Earth model
                spin_speed = earth_cfg.get("spinSpeed", 12)
                stopped_val = "true" if earth_cfg.get("stopped") else "false"
                if is_stop_event:
                    # Earth stops mid-shot with momentum vector
                    lines.append(f"    layer(g, cam, 0.8, gg => {{")
                    lines.append(f"      const cx = {540 if is_vertical else 960}, cy = {960 if is_vertical else 540};")
                    lines.append(f"      const isHalted = lt > (info.dur * 0.35);")
                    lines.append(f"      const vProg = ease.power2Out(prog(lt, info.dur * 0.35, info.dur * 0.9));")
                    lines.append(f"      drawDetailedEarth(gg, cx, cy, 275, lt, {{")
                    lines.append(f"        spinSpeed: isHalted ? 0 : {spin_speed},")
                    lines.append(f"        stopped: isHalted,")
                    lines.append(f"        showVector: isHalted,")
                    lines.append(f"        vectorT: vProg,")
                    lines.append(f"        tsunamiSurge: isHalted ? vProg : 0")
                    lines.append(f"      }});")
                    lines.append(f"    }});")
                else:
                    # Actively rotating Earth
                    lines.append(f"    layer(g, cam, 0.8, gg => {{")
                    lines.append(f"      const cx = {540 if is_vertical else 960}, cy = {960 if is_vertical else 540};")
                    lines.append(f"      drawDetailedEarth(gg, cx, cy, 275, lt, {{")
                    lines.append(f"        spinSpeed: {spin_speed},")
                    lines.append(f"        stopped: {stopped_val}")
                    lines.append(f"      }});")
                    lines.append(f"    }});")

            elif "cta" in beat_desc.lower() or "bigface" in beat_desc.lower() or sid == plan_shots[-1].get("shot_id"):
                # Clean bigFace reaction
                lines.append(f"    layer(g, cam, 1.0, gg => {{")
                lines.append(f"      bigFace(gg, {540 if is_vertical else 960}, {780 if is_vertical else 540}, 260, {{")
                lines.append(f"        outfit: HERO, expr: 'realization', blink: blinkAt(lt), rimColor: '#ffaa00'")
                lines.append(f"      }});")
                lines.append(f"    }});")

            else:
                # Character acting scene with grounding contact shadow
                pose_expr = "breathe(posesAt(lt, [[0, 'stand'], [0.6, 'holdFront']], 0.4), lt, 0.7)"
                char_expr = "neutral"
                if "panic" in beat_desc.lower() or "shock" in beat_desc.lower():
                    pose_expr = "POSES.handsOnHead"
                    char_expr = "panic"
                elif "crouch" in beat_desc.lower() or "debris" in beat_desc.lower():
                    pose_expr = "POSES.shrug"
                    char_expr = "terrified"

                lines.append(f"    layer(g, cam, 1.0, gg => {{")
                lines.append(f"      const GY = E.H * 0.78;")
                lines.append(f"      gg.fillStyle = 'rgba(0,0,0,0.35)'; gg.beginPath(); gg.ellipse({540 if is_vertical else 960}, GY + 2, 75, 13, 0, 0, Math.PI * 2); gg.fill();")
                lines.append(f"      drawFigure(gg, {{")
                lines.append(f"        x: {540 if is_vertical else 960}, y: GY, s: 2.1, facing: 1,")
                lines.append(f"        pose: {pose_expr},")
                lines.append(f"        outfit: HERO, expr: '{char_expr}', blink: blinkAt(lt),")
                lines.append(f"        rim: {{ dir: [-0.8, -0.4], color: '#ffaa00' }}{', rim2: { color: \"#ef4444\", dir: [0.9, -0.2] }' if dual_rim else ''}")
                lines.append(f"      }});")
                if "speed" in beat_desc.lower() or "momentum" in beat_desc.lower():
                    lines.append(f"      speedLines(gg, lt, {{ count: 30, angle: 0, speed: 1600, color: 'rgba(239, 68, 68, 0.35)' }});")
                lines.append(f"    }});")

            # Minimalist typography HUD
            lines.append(f"    hudHeader(g, lt, {{ title: '{header_title}', status: '{header_sub}', y: {240 if is_vertical else 160}, dotColor: '#38bdf8' }});")
            lines.append(f"  }}")
            lines.append(f"}});")
            lines.append("")

        return "\n".join(lines)
