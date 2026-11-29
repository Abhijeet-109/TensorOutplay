"""
Animation Director Agent — produces an explicit, structured animation plan
for every scene before any rendering begins. No LLM calls for deterministic
checks. LLM is used only for creative shot-direction text, and only once.
"""

import re
import json
from pathlib import Path
from typing import Dict, Any, List, Optional

CAMERA_PRESETS = ["dollyIn", "dollyOut", "panLeft", "panRight", "handheld", "impact", "pushFast", "holdFront"]
VALID_EXPRESSIONS = ["realization", "panic", "terrified", "skeptical", "deadpan", "determined", "blush", "annoyed"]
VALID_TRANSITIONS = ["cutCurve", "zoomThrough", "inverseZoom", "rackFocus", "holdFront", "pushFast", "dissolve"]

# Minimum motion beat density for Shorts: at least 1 beat per this many seconds
SHORTS_MAX_STATIC_HOLD_SEC = 3.0
# Minimum beats for a 45s Short
SHORTS_MIN_BEATS_FOR_45S = 14


def _clamp_beats(total_duration_sec: float, min_beats: int = SHORTS_MIN_BEATS_FOR_45S) -> int:
    """Minimum number of visual beats required for a given duration."""
    natural = max(min_beats, int(total_duration_sec / 2.5))
    return natural


def enforce_earth_rotation(shot: Dict[str, Any]) -> Dict[str, Any]:
    """
    Validates or corrects Earth animation config for a shot.
    - Earth MUST visibly rotate (spinSpeed > 0) before the stop event.
    - Earth must be initialized with stopped=false for pre-stop shots.
    - Only the specific stop-event shot sets stopped=true.
    Returns corrected animation config for the shot.
    """
    anim = shot.get("animation", {})
    earth_cfg = anim.get("earth_config", {})

    is_stop_event_shot = shot.get("is_earth_stop_event", False)
    is_earth_shot = shot.get("requires_earth", False)

    if not is_earth_shot:
        return shot

    if is_stop_event_shot:
        # The stop-event shot: starts rotating, then stops at stop_at_t
        earth_cfg["stopped"] = False
        earth_cfg["spinSpeed"] = earth_cfg.get("spinSpeed", 0.015)
        earth_cfg["stop_at_t"] = earth_cfg.get("stop_at_t", 0.4)  # fraction of shot duration
        earth_cfg["showVector"] = earth_cfg.get("showVector", True)
        earth_cfg["vectorT"] = "prog(t, stop_at_t, 1.0)"
        anim["note"] = "Earth rotates at spinSpeed, then stopped=true is set at stop_at_t fraction. showVector animates the eastward inertia vector."
    else:
        # Pre-stop shots: always rotating
        earth_cfg["stopped"] = False
        earth_cfg["spinSpeed"] = earth_cfg.get("spinSpeed", 0.015)
        anim["note"] = "Earth actively rotating. Never initialize as permanently stopped before the stop-event shot."

    anim["earth_config"] = earth_cfg
    shot["animation"] = anim
    return shot


def enforce_motion_density(shots: List[Dict[str, Any]], video_format: str, total_duration_sec: float) -> Dict[str, Any]:
    """
    Validates shot list for motion density rules.
    Returns a report of violations and corrections.
    """
    is_short = video_format in ("short", "9:16")
    violations = []
    corrections = []

    if is_short:
        min_beats = _clamp_beats(total_duration_sec)
        actual_beats = len(shots)
        if actual_beats < min_beats:
            violations.append(
                f"VIOLATION: Only {actual_beats} shots for {total_duration_sec:.0f}s Short. "
                f"Minimum required: {min_beats} (target 1 beat per 2.5–3.5s)."
            )
            corrections.append(
                f"Split long shots into sub-shots. Split any shot > {SHORTS_MAX_STATIC_HOLD_SEC}s "
                f"that lacks a mid-shot animation event (camera move, character action, text reveal)."
            )

        for shot in shots:
            dur = shot.get("duration_sec", shot.get("dur", 3.0))
            cam = shot.get("animation", {}).get("camera_preset")
            has_motion_event = shot.get("animation", {}).get("has_mid_shot_event", False)
            if dur > SHORTS_MAX_STATIC_HOLD_SEC and not has_motion_event and cam in (None, "still"):
                violations.append(
                    f"STATIC HOLD VIOLATION: shot {shot.get('shot_id')} holds for {dur:.1f}s "
                    f"with no camera move and no mid-shot event."
                )
                corrections.append(
                    f"shot {shot.get('shot_id')}: Add cameraRig preset (dollyIn/panLeft/handheld) "
                    f"and at least one mid-shot animation event (blinkAt, characterAction, textReveal)."
                )

    return {
        "violations": violations,
        "corrections": corrections,
        "is_valid": len(violations) == 0,
        "min_beats_required": _clamp_beats(total_duration_sec) if is_short else 0,
        "actual_beats": len(shots),
    }


def build_animation_plan(
    shot_breakdown: List[Dict[str, Any]],
    topic: str,
    video_format: str,
    total_duration_sec: float,
    scene_manifest: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """
    Deterministic animation plan builder.
    Assigns camera preset, motion events, transition, and character actions
    for every shot. Uses heuristics derived from shot beat description.
    No LLM call.
    """
    is_short = video_format in ("short", "9:16")
    plan: List[Dict[str, Any]] = []
    topic_lower = topic.lower()

    # Determine which shot is the earth-stop event
    earth_stop_idx: Optional[int] = None
    for i, shot in enumerate(shot_breakdown):
        beat = (shot.get("beat") or shot.get("description") or "").lower()
        if any(kw in beat for kw in ["stops", "stopped", "halt", "freeze", "stop event"]):
            earth_stop_idx = i
            break

    for i, shot in enumerate(shot_breakdown):
        shot_id = shot.get("shot_id", f"s{i+1:03d}")
        beat = (shot.get("beat") or shot.get("description") or "").lower()
        dur = float(shot.get("dur", shot.get("duration_sec", 3.0)))

        # Camera preset heuristic
        if i == 0:
            cam = "dollyIn"  # Hook shot always pulls in
        elif "cta" in beat or "ending" in beat or "question" in beat or "what do you" in beat:
            cam = "holdFront"  # CTA holds for deliberate effect
        elif "impact" in beat or "crash" in beat or "explosion" in beat or "shock" in beat:
            cam = "impact"
        elif "reveal" in beat or "close" in beat or "bigface" in beat or "reaction" in beat:
            cam = "dollyIn"
        elif "pull" in beat or "earth" in beat or "global" in beat or "world" in beat:
            cam = "dollyOut"
        elif i % 3 == 0:
            cam = "panLeft"
        elif i % 3 == 1:
            cam = "handheld"
        else:
            cam = "dollyIn"

        # Transition heuristic (between this shot and next)
        if i == 0:
            transition = "cutCurve"
        elif "earth" in beat or "space" in beat or "globe" in beat:
            transition = "zoomThrough"
        elif "reaction" in beat or "bigface" in beat or "close" in beat:
            transition = "rackFocus"
        elif "payoff" in beat or "reveal" in beat:
            transition = "inverseZoom"
        else:
            transition = "cutCurve"

        # Mid-shot events
        events = []
        if dur > 2.0:
            events.append("blinkAt(lt)")
        if dur > 2.5 and any(kw in beat for kw in ["character", "hero", "mc", "figure", "person"]):
            events.append("breathe()")
        if any(kw in beat for kw in ["panic", "shock", "fear", "recoil"]):
            events.append("POSES.handsOnHead")
            events.append("expr: 'terrified'")
        if any(kw in beat for kw in ["realization", "understanding", "reveal"]):
            events.append("expr: 'realization'")
        if any(kw in beat for kw in ["countdown", "timer", "clock"]):
            events.append("countdown_clock(rem)")
        if any(kw in beat for kw in ["speed", "supersonic", "vector", "inertia", "arrow"]):
            events.append("speedLines() + velocity_vector()")
        if any(kw in beat for kw in ["fire", "flame", "burning", "lava"]):
            events.append("realisticFire() — multi-layer ember + sparks")
        if any(kw in beat for kw in ["shake", "quake", "earthquake", "rumble"]):
            events.append("floorRumble() + screenShake()")

        # Earth animation config
        requires_earth = any(kw in beat or kw in topic_lower for kw in ["earth", "globe", "planet", "spin", "rotation"])
        earth_cfg = {}
        is_stop_event = (earth_stop_idx is not None and i == earth_stop_idx)
        if requires_earth:
            if is_stop_event:
                earth_cfg = {
                    "stopped": False,
                    "spinSpeed": 0.015,
                    "stop_at_t": 0.35,
                    "showVector": True,
                    "vectorT_expr": "prog(t, 0.35, 1.0)",
                }
                events.append("Earth: rotate → stopped=true at 35% of shot. Animate eastward inertia vector.")
            else:
                earth_cfg = {
                    "stopped": False,
                    "spinSpeed": 0.015,
                }
                events.append("Earth: continuously rotating (spinSpeed=0.015). NOT stopped.")

        # Dual rim light for tech/screen shots
        dual_rim = any(kw in beat for kw in ["monitor", "hologram", "portal", "screen", "computer", "scan"])

        # Layer depth for parallax
        layer_depth = "multiplane" if any(kw in beat for kw in ["space", "earth", "sky", "outdoor"]) else "flat"

        shot_plan = {
            "shot_id": shot_id,
            "duration_sec": dur,
            "beat": shot.get("beat") or shot.get("description", ""),
            "animation": {
                "camera_preset": cam,
                "layer_depth": layer_depth,
                "mid_shot_events": events,
                "transition_out": transition,
                "has_mid_shot_event": len(events) > 0,
                "dual_rim": dual_rim,
                "earth_config": earth_cfg,
            },
            "requires_earth": requires_earth,
            "is_earth_stop_event": is_stop_event,
        }

        plan.append(shot_plan)

    # Motion density validation
    density_report = enforce_motion_density(plan, video_format, total_duration_sec)

    return {
        "animation_plan": plan,
        "density_report": density_report,
        "total_shots": len(plan),
        "total_duration_sec": total_duration_sec,
        "video_format": video_format,
        "earth_stop_shot": shot_breakdown[earth_stop_idx].get("shot_id") if earth_stop_idx is not None else None,
        "motion_doctrine": {
            "max_static_hold_sec": SHORTS_MAX_STATIC_HOLD_SEC,
            "min_beats_for_45s": SHORTS_MIN_BEATS_FOR_45S,
            "earth_rule": "MANDATORY: Earth rotates visibly before stopped=true",
            "camera_rule": "Every shot must use cameraRig() preset",
            "blinking_rule": "blinkAt() on all character shots > 2s",
            "breathe_rule": "breathe() on character poses in shots > 2.5s",
        },
    }


class AnimationDirectorAgent:
    """
    Animation Director: produces structured animation plans, enforces motion doctrine,
    detects static holds, and validates Earth rotation configuration.
    Uses LLM only for the creative shot-direction narrative (once per production).
    All structural checks are deterministic (no LLM).
    """

    def __init__(self, router=None):
        self.router = router  # optional: only used for creative direction text

    def plan(
        self,
        shot_breakdown: List[Dict[str, Any]],
        topic: str,
        video_format: str,
        total_duration_sec: float,
        scene_manifest: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Full animation plan. Deterministic structural checks first,
        then optional LLM direction text if router is available and task is genuinely creative.
        """
        base_plan = build_animation_plan(
            shot_breakdown, topic, video_format, total_duration_sec, scene_manifest
        )

        # Optional: LLM adds per-shot direction text (one call, low token usage)
        if self.router and not base_plan["density_report"]["violations"]:
            shots_summary = "\n".join(
                f"- {s['shot_id']} ({s['duration_sec']:.1f}s): {s['beat']}"
                for s in base_plan["animation_plan"]
            )
            prompt = (
                f"You are an animation director for '{topic}' ({video_format} video, {total_duration_sec:.0f}s).\n"
                f"For each shot, write 1 sentence of specific direction: what the character does, what moves, what's on screen.\n"
                f"Shots:\n{shots_summary}\n"
                f"Return JSON: {{\"shot_directions\": {{\"s001\": \"...\", ...}}}}"
            )
            try:
                res = self.router.execute_text_completion("storyboard_planning", prompt)
                content = res.get("content", "")
                match = re.search(r"\{.*\}", content, re.DOTALL)
                if match:
                    directions = json.loads(match.group(0)).get("shot_directions", {})
                    for shot in base_plan["animation_plan"]:
                        sid = shot["shot_id"]
                        if sid in directions:
                            shot["direction_text"] = directions[sid]
            except Exception:
                pass  # Direction text is optional; structural plan is complete regardless

        return base_plan

    def validate_earth_animation(self, animation_plan: Dict[str, Any]) -> List[str]:
        """
        Validates that Earth rotation is correctly configured.
        Returns list of error strings (empty = valid).
        """
        errors = []
        earth_shots = [s for s in animation_plan.get("animation_plan", []) if s.get("requires_earth")]

        if not earth_shots:
            return errors

        stop_shots = [s for s in earth_shots if s.get("is_earth_stop_event")]
        pre_stop_shots = [s for s in earth_shots if not s.get("is_earth_stop_event")]

        for s in pre_stop_shots:
            cfg = s["animation"].get("earth_config", {})
            if cfg.get("stopped") is True:
                errors.append(
                    f"EARTH BUG: shot {s['shot_id']} has stopped=true before the stop-event shot. "
                    f"Earth must visibly rotate before stopping."
                )
            if cfg.get("spinSpeed", 0) <= 0:
                errors.append(
                    f"EARTH BUG: shot {s['shot_id']} has spinSpeed=0 (no rotation). "
                    f"Earth must visibly rotate before the stop event."
                )

        for s in stop_shots:
            cfg = s["animation"].get("earth_config", {})
            if cfg.get("stopped") is True and "stop_at_t" not in cfg:
                errors.append(
                    f"EARTH BUG: stop-event shot {s['shot_id']} is permanently stopped from frame 0. "
                    f"Set stopped=false and transition stopped=true at stop_at_t fraction of the shot."
                )

        return errors

    def detect_static_holds(self, animation_plan: Dict[str, Any]) -> List[str]:
        """
        Returns list of shots with static hold violations.
        """
        violations = []
        for shot in animation_plan.get("animation_plan", []):
            dur = shot.get("duration_sec", 3.0)
            has_event = shot["animation"].get("has_mid_shot_event", False)
            cam = shot["animation"].get("camera_preset")
            if dur > SHORTS_MAX_STATIC_HOLD_SEC and not has_event and cam in (None, "still"):
                violations.append(f"shot {shot['shot_id']}: {dur:.1f}s static hold with no motion event")
        return violations
