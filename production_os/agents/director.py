import re
import json
from typing import Dict, Any, List, Optional
from pydantic import BaseModel, Field
from production_os.router.model_router import ModelRouter
from production_os.db.database import ProductionDatabase

# Known exact scientific test fixtures for deterministic offline verification
KNOWN_EXACT_VERIFIED_PHYSICS = {
    "light from the sun takes over 8 minutes to reach earth": {
        "claim": "Light from the Sun takes over 8 minutes to reach Earth",
        "status": "verified",
        "category": "verified",
        "formula_or_source": "Finite speed of light c = 299,792,458 m/s; Mean Sun-Earth distance 1 AU ≈ 149.6e6 km; t = d/c ≈ 499s (8m 19s)",
        "evidence_summary": "Photons propagating in vacuum at speed c require ~499 seconds to traverse 1 AU from the solar photosphere to Earth."
    },
    "thermal inertia prevents instant surface freezing": {
        "claim": "Thermal inertia prevents instant surface freezing",
        "status": "verified",
        "category": "verified",
        "formula_or_source": "Atmospheric & Oceanic Thermal Capacity; Stefan-Boltzmann Law P = εσAT^4",
        "evidence_summary": "The heat capacity of Earth's oceans (~4.2 J/g·K) and atmosphere buffers radiative cooling, requiring days to drop below 0°C rather than freezing instantly."
    },
    "orbital velocity of earth is approximately 30 km/s": {
        "claim": "Orbital velocity of Earth is approximately 30 km/s",
        "status": "verified",
        "category": "verified",
        "formula_or_source": "Vis-viva equation v = sqrt(GM/r); v_earth ≈ 29.78 km/s (~66,600 mph)",
        "evidence_summary": "Earth orbits the Sun at an average velocity of 29.78 km/s in stable gravitational equilibrium."
    }
}

KNOWN_EXACT_FALSE_OR_UNSUPPORTED = {
    "drinking orange juice cures gravity immediately": {
        "claim": "Drinking orange juice cures gravity immediately",
        "status": "false",
        "category": "false",
        "formula_or_source": "General Relativity / Universal Gravitation F = G*m1*m2/r^2",
        "evidence_summary": "Biological ingestion of citrus liquids has zero effect on gravitational mass or spacetime curvature."
    },
    "magic crystals accelerate light to infinity": {
        "claim": "Magic crystals accelerate light to infinity",
        "status": "false",
        "category": "false",
        "formula_or_source": "Special Relativity (c is an invariant speed limit in vacuum)",
        "evidence_summary": "No material accelerates light beyond c; in refractive crystalline media, light phase velocity decreases (v = c/n)."
    }
}

class ScriptPackage(BaseModel):
    title: str
    video_format: str = "short"  # "short" (9:16) or "longform" (16:9)
    target_duration_sec: float
    hook_line: str
    body_paragraphs: List[str]
    cta_line: str
    full_script_text: str
    factual_citations: List[Dict[str, Any]]
    unverified_claims: List[str] = Field(default_factory=list)
    shot_breakdown: List[Dict[str, Any]]
    storyboard: Optional[Dict[str, Any]] = None

class DirectorAgent:
    """Director Agent: Complete pre-production intelligence for both Shorts and Long-Form.
    Owns:
    1. Topic discovery & evaluation
    2. Viral angle development & expectation flip
    3. Hook generation
    4. Format-adaptive script generation (35-50s Shorts vs 6-Act Long-Form)
    5. Rigorous scientific fact verification (fails closed without valid citation, 1:1 mapping)
    6. Storyboard & scene planning
    """

    def __init__(self, router: ModelRouter, db: ProductionDatabase):
        self.router = router
        self.db = db

    def evaluate_topic(self, raw_topic: str, video_format: str = "short",
                       channel_metrics: Dict[str, Any] = None) -> Dict[str, Any]:
        """Dynamically evaluates topic research, expectation flip, and tension hooks.

        Args:
            raw_topic: The proposed video topic.
            video_format: "short" or "longform".
            channel_metrics: Optional structured channel performance data from analytics.
                Expected keys: avg_view_duration_sec, top_performing_topics, ctr_percent,
                subscriber_count, comments_per_view_ratio, best_performing_format.
        """
        metrics_context = ""
        if channel_metrics and isinstance(channel_metrics, dict):
            # Normalize live telemetry schema from GrowthAgent.load_live_telemetry()
            yt = channel_metrics.get("youtube") if isinstance(channel_metrics.get("youtube"), dict) else channel_metrics
            summary = yt.get("analytics_28d_summary") or {}
            top_list = yt.get("analytics_28d_top_10") or yt.get("live_all_videos") or []
            
            avd = channel_metrics.get("avg_view_duration_sec") or summary.get("average_view_duration_sec")
            top_topics = channel_metrics.get("top_performing_topics") or [v.get("title") for v in top_list if isinstance(v, dict) and v.get("title")]
            ctr = channel_metrics.get("ctr_percent")
            sub_count = (yt.get("channel") or {}).get("subscribers") or channel_metrics.get("subscriber_count")
            best_fmt = channel_metrics.get("best_performing_format", video_format)
            
            metrics_context = "\n\nChannel Performance Context (use this to sharpen your evaluation):\n"
            if avd:
                metrics_context += f"- Average view duration: {float(avd):.1f}s\n"
            if sub_count:
                metrics_context += f"- Total channel subscribers: {sub_count}\n"
            if top_topics:
                metrics_context += f"- Top performing topics: {', '.join(str(t) for t in top_topics[:5])}\n"
            if ctr:
                metrics_context += f"- Current CTR: {float(ctr):.2f}%\n"
            if best_fmt:
                metrics_context += f"- Best performing format: {best_fmt}\n"
            metrics_context += (
                "Use this data to assess whether this topic aligns with proven audience behavior "
                "or represents a calculated departure. Flag any tension with the existing data."
            )

        prompt = (
            f"You are the Director of high-retention animated science videos for channel Tensor Outplay. "
            f"Evaluate the viral potential of this topic: '{raw_topic}' for format '{video_format}'. "
            f"Identify: 1) What the audience thinks happens vs what actually happens scientifically. "
            f"2) A 3-second tension hook line. 3) The emotional/physical stake. "
            f"4) Why this topic is or isn't a good bet based on channel data provided."
            f"{metrics_context}"
            f"\nReturn strict JSON with keys: 'angle', 'hook', 'emotional_stake', 'core_twist', 'channel_fit_score' (0-10)."
        )
        res = self.router.execute_text_completion("viral_topic_research", prompt)
        content = res["content"]
        
        data = {}
        match = re.search(r"\{.*\}", content, re.DOTALL)
        if match:
            try:
                data = json.loads(match.group(0))
            except Exception:
                data = {}

        channel_fit = data.get("channel_fit_score")
        return {
            "topic": raw_topic,
            "video_format": video_format,
            "angle": data.get("angle", "Sensory contrast + ticking clock countdown"),
            "hook": data.get("hook", f"{raw_topic}. You still have seconds to act."),
            "emotional_stake": data.get("emotional_stake", "Thermal inertia keeps you alive, but hope dies first."),
            "core_twist": data.get("core_twist", "The physical reality is slower and stranger than the movies depict."),
            "channel_fit_score": channel_fit,
            "channel_fit_notes": data.get("channel_fit_notes", data.get("notes", "")),
            "metrics": res
        }

    def verify_facts_and_physics(self, topic: str, claims: List[str]) -> Dict[str, Any]:
        """Genuinely verifies scientific claims against concrete physics formulas and empirical references.
        FAILS CLOSED: Every submitted claim must have exactly one corresponding verification result (1:1 mapping).
        Rejects missing, duplicated, malformed, or unrelated claim results.
        Clearly categorizes into: 'verified', 'partially_supported', 'misleading', 'false', 'unverified'.
        Only 'verified' claims pass the verification gate.
        """
        if not claims:
            return {"verified": True, "citations": [], "unverified": [], "categorized": {}, "results": []}

        clean_claims = [c.strip() for c in claims if c and c.strip()]
        if not clean_claims:
            return {"verified": True, "citations": [], "unverified": [], "categorized": {}, "results": []}

        prompt = (
            f"Rigorous scientific fact-check for video topic '{topic}'.\n"
            f"Claims to verify (verify EVERY claim individually with 1:1 correspondence):\n{json.dumps(clean_claims)}\n\n"
            f"For each claim, output an object with:\n"
            f"- claim: exact statement from input\n"
            f"- classification: one of ['verified', 'partially_supported', 'misleading', 'false', 'unverified']\n"
            f"- formula_or_source: Specific mathematical formula, physical law, or peer-reviewed citation (e.g. 'Stefan-Boltzmann law', 'c = 299,792,458 m/s', 'Sobotta Anatomy Table 4.2')\n"
            f"- evidence_summary: Concrete empirical justification\n\n"
            f"Return strict JSON object with key 'results': list of objects matching the input claims 1:1."
        )

        res = self.router.execute_text_completion("fact_checking_and_physics", prompt)
        content = res["content"]

        verified_citations = []
        unverified_claims = []
        categorized: Dict[str, List[Dict[str, Any]]] = {
            "verified": [],
            "partially_supported": [],
            "misleading": [],
            "false": [],
            "unverified": []
        }
        ordered_results = []

        # Offline Mock Mode (Exact string fixtures only - NO broad keyword matching!)
        if not res.get("live_call"):
            for claim in clean_claims:
                key = claim.lower().strip()
                if key in KNOWN_EXACT_VERIFIED_PHYSICS:
                    entry = dict(KNOWN_EXACT_VERIFIED_PHYSICS[key])
                    entry["claim"] = claim
                    verified_citations.append(entry)
                    categorized["verified"].append(entry)
                    ordered_results.append(entry)
                elif key in KNOWN_EXACT_FALSE_OR_UNSUPPORTED:
                    entry = dict(KNOWN_EXACT_FALSE_OR_UNSUPPORTED[key])
                    entry["claim"] = claim
                    unverified_claims.append(claim)
                    categorized["false"].append(entry)
                    ordered_results.append(entry)
                else:
                    entry = {
                        "claim": claim,
                        "status": "unverified",
                        "category": "unverified",
                        "formula_or_source": "",
                        "evidence_summary": "No verified peer-reviewed scientific source found."
                    }
                    unverified_claims.append(claim)
                    categorized["unverified"].append(entry)
                    ordered_results.append(entry)
        else:
            # Live Mode Parsing & Strict 1:1 Claim Alignment
            match = re.search(r"\{.*\}", content, re.DOTALL)
            if not match:
                return {
                    "verified": False,
                    "citations": [],
                    "unverified": clean_claims,
                    "categorized": {"unverified": [{"claim": c, "status": "unverified", "category": "unverified", "formula_or_source": "", "evidence_summary": "Malformed response from provider"} for c in clean_claims]},
                    "error": "Malformed verification response from provider",
                    "metrics": res
                }

            try:
                data = json.loads(match.group(0))
                raw_results = data.get("results", [])
                
                # Check for 1:1 mapping: must have result for every claim without duplicates
                seen_claims = set()
                result_map: Dict[str, Dict[str, Any]] = {}
                for r in raw_results:
                    c_text = r.get("claim", "").strip()
                    if c_text in seen_claims:
                        return {
                            "verified": False,
                            "citations": [],
                            "unverified": clean_claims,
                            "error": f"Duplicate claim result received from provider: '{c_text}'",
                            "metrics": res
                        }
                    seen_claims.add(c_text)
                    result_map[c_text.lower()] = r

                for claim in clean_claims:
                    r = result_map.get(claim.lower())
                    if not r:
                        unverified_claims.append(claim)
                        entry = {
                            "claim": claim,
                            "status": "unverified",
                            "category": "unverified",
                            "formula_or_source": "",
                            "evidence_summary": "Missing verification result from provider."
                        }
                        categorized["unverified"].append(entry)
                        ordered_results.append(entry)
                        continue

                    source = str(r.get("formula_or_source") or "").strip()
                    evidence = str(r.get("evidence_summary") or "").strip()
                    raw_status = str(r.get("classification") or r.get("status") or "").lower().strip()

                    if ("verified" in raw_status or "true" in raw_status) and "partially" not in raw_status and "false" not in raw_status:
                        cat = "verified"
                    elif "partially" in raw_status:
                        cat = "partially_supported"
                    elif "misleading" in raw_status:
                        cat = "misleading"
                    elif "false" in raw_status:
                        cat = "false"
                    else:
                        cat = "unverified"

                    has_substance = len(source) >= 8 and len(evidence) >= 12 and source.lower() not in ["n/a", "none", "unknown"]

                    entry = {
                        "claim": claim,
                        "status": "Verified True" if cat == "verified" and has_substance else cat.replace("_", " ").title(),
                        "category": cat if has_substance else "unverified",
                        "formula_or_source": source if has_substance else "",
                        "evidence_summary": evidence if has_substance else "Insufficient empirical evidence or source citation provided."
                    }

                    if entry["category"] == "verified":
                        verified_citations.append(entry)
                    else:
                        unverified_claims.append(claim)

                    categorized[entry["category"]].append(entry)
                    ordered_results.append(entry)

            except Exception as e:
                return {
                    "verified": False,
                    "citations": [],
                    "unverified": clean_claims,
                    "error": f"JSON parsing failed: {str(e)}",
                    "metrics": res
                }

        all_verified = (len(clean_claims) > 0) and (len(verified_citations) == len(clean_claims)) and (len(unverified_claims) == 0)

        return {
            "verified": all_verified,
            "citations": verified_citations,
            "unverified": unverified_claims,
            "categorized": categorized,
            "results": ordered_results,
            "metrics": res
        }

    def generate_storyboard(self, topic: str, video_format: str, shots: Optional[List[Dict[str, Any]]] = None) -> Dict[str, Any]:
        """Generates production-ready scene planning and storyboard breakdown.
        Replaces generic repeated placeholders with topic- and format-specific scene choreography.
        """
        clean_fmt = "longform" if video_format.lower() in ["longform", "16:9", "documentary"] else "short"

        if clean_fmt == "longform":
            if not shots or len(shots) < 6:
                acts = [
                    {
                        "act": "act_01_hook",
                        "setting": f"Ordinary urban environment — morning cafe or sunlit room as {topic} suddenly initiates",
                        "beats": [
                            {"shot": 1, "description": f"Sensory establishing shot: Everyday world before {topic}", "camera": "dollyIn", "visual": "cafeStorefront"},
                            {"shot": 2, "description": "The subtle anomaly: Shadows shift, instruments alert", "camera": "pushFast", "visual": "inWorldObject"},
                            {"shot": 3, "description": "In-world title reveal on glowing glass", "camera": "cutCurve", "visual": "inWorldTitle"}
                        ]
                    },
                    {
                        "act": "act_02_premise",
                        "setting": "Cast headquarters — MC and Jake/Maya register the non-negotiable physical laws",
                        "beats": [
                            {"shot": 4, "description": "MC direct audience address, framing the physical stake", "camera": "drawFigureFront", "visual": "officeScene"},
                            {"shot": 5, "description": "Jake comedic shock reaction, Maya monitoring telemetry", "camera": "panLeft", "visual": "ecgMonitor"},
                            {"shot": 6, "description": "Threshold countdown calculation on holographic HUD", "camera": "dollyIn", "visual": "hologramBox"}
                        ]
                    },
                    {
                        "act": "act_03_science",
                        "setting": "Academic laboratory & Vitruvian / planetary anatomy cutaway",
                        "beats": [
                            {"shot": 7, "description": f"Sobotta-grade anatomical or orbital Earth cutaway demonstrating mechanics of {topic}", "camera": "dollyIn", "visual": "drawOrbitalEarth"},
                            {"shot": 8, "description": "Primary academic citation strip with peer-reviewed equations", "camera": "panRight", "visual": "citationStrip"},
                            {"shot": 9, "description": "Microscopic / molecular level interaction breakdown", "camera": "pushFast", "visual": "dnaHelix"}
                        ]
                    },
                    {
                        "act": "act_04_escalation",
                        "setting": "Global perspective shift & multi-location crisis escalation",
                        "beats": [
                            {"shot": 10, "description": "Split comparison panel showing systemic divergence across continents", "camera": "splitComparePanel", "visual": "drawWorldMap"},
                            {"shot": 11, "description": "Emergency vehicle dispatch and infrastructure strain", "camera": "panLeft", "visual": "emergencyVehicles"},
                            {"shot": 12, "description": "Secondary cast callback: running prop counter reaches critical level", "camera": "impact", "visual": "propCounter"}
                        ]
                    },
                    {
                        "act": "act_05_climax",
                        "setting": "Action/emotional peak with high-stakes physical consequences",
                        "beats": [
                            {"shot": 13, "description": "The climax event reaches maximum physical pressure", "camera": "impact", "visual": "realisticFire"},
                            {"shot": 14, "description": "MC faces the critical decision point: lift or evacuate", "camera": "handheld", "visual": "bigFaceClimax"},
                            {"shot": 15, "description": "Atmospheric stillness beat right before final resolution", "camera": "dollyOut", "visual": "atmosphericHaze"}
                        ]
                    },
                    {
                        "act": "act_06_outro",
                        "setting": "Resolution & 15-second YouTube End-Screen Diorama",
                        "beats": [
                            {"shot": 16, "description": f"The lasting consequence of {topic} on future reality", "camera": "dollyIn", "visual": "streetSunset"},
                            {"shot": 17, "description": "End-Screen Diorama: MC & cast positioned strictly on Left X < 960", "camera": "still", "visual": "youtubeEndScreenDiorama"},
                            {"shot": 18, "description": "Balanced Like & Subscribe pills in open visual pocket with subscribe circle clearance", "camera": "still", "visual": "ctaCards"}
                        ]
                    }
                ]
            else:
                acts = [
                    {"act": f"act_0{i+1}", "setting": f"Act {i+1} covering {topic}", "beats": shots[i*3:(i+1)*3]}
                    for i in range(6)
                ]
            return {
                "format": "longform",
                "production_ready": True,
                "acts": acts,
                "aspect_ratio": "16:9",
                "safe_zone": "Full 1920x1080 canvas with End-Screen diorama restricted to Left X < 960"
            }
        else:
            if not shots or len(shots) < 6:
                short_shots = [
                    {"shot_id": "s01", "dur": 3.0, "beat": f"0-3s Tension Hook: {topic} begins immediately without warning", "camera": "dollyIn", "tier": "Graphic Y: 360-1450"},
                    {"shot_id": "s02", "dur": 2.5, "beat": "Sensory delay: What your eyes see vs physical speed of information", "camera": "pushFast", "tier": "Graphic Y: 360-1450"},
                    {"shot_id": "s03", "dur": 2.5, "beat": "In-world reaction: MC eyes widen, amber rim light pulses", "camera": "cutCurve", "tier": "Graphic Y: 360-1450"},
                    {"shot_id": "s04", "dur": 3.0, "beat": "Scientific reality check: Geometric diagram with dark backing chips", "camera": "panLeft", "tier": "Graphic Y: 360-1450"},
                    {"shot_id": "s05", "dur": 2.5, "beat": "Atmospheric transition: Pressure drops, skies darken", "camera": "dollyOut", "tier": "Graphic Y: 360-1450"},
                    {"shot_id": "s06", "dur": 3.0, "beat": "Biological impact: Sobotta Vitruvian layer reveals internal effect", "camera": "dollyIn", "tier": "Graphic Y: 360-1450"},
                    {"shot_id": "s07", "dur": 2.5, "beat": "The tipping point: Things you thought were safe begin to fail", "camera": "impact", "tier": "Graphic Y: 360-1450"},
                    {"shot_id": "s08", "dur": 2.5, "beat": "Close-up realization: bigFace acting expression (EXPR.realization)", "camera": "still", "tier": "Graphic Y: 360-1450"},
                    {"shot_id": "s09", "dur": 3.0, "beat": "Climax escalation: Structural failure or environmental collapse", "camera": "pushFast", "tier": "Graphic Y: 360-1450"},
                    {"shot_id": "s10", "dur": 2.5, "beat": "Stillness beat: 0.5s pause right before the final revelatory truth", "camera": "still", "tier": "Graphic Y: 360-1450"},
                    {"shot_id": "s11", "dur": 3.5, "beat": "The final consequence: The twist that changes how you view the universe", "camera": "dollyIn", "tier": "Graphic Y: 360-1450"},
                    {"shot_id": "s12", "dur": 4.5, "beat": "Open Dilemma CTA: Minimalist luxury countdown locked to comment trigger", "camera": "still", "tier": "Telemetry Y: 1500-1720"}
                ]
            else:
                short_shots = shots

            return {
                "format": "short",
                "production_ready": True,
                "safe_zones": "9:16 Three-Tier Vertical Safe Zones (Header Y: 200-320, Graphic Y: 360-1450, Subtitles Y: 1500-1720)",
                "camera_moves": ["dollyIn", "pushFast", "panLeft", "impact", "cutCurve"],
                "shots": short_shots,
                "aspect_ratio": "9:16"
            }

    def draft_copyable_script(self, topic: str, angle: str, hook: str, video_format: str = "short", duration_sec: float = 42.0) -> ScriptPackage:
        """Authors dynamic script tailored to topic, pacing, and format, running real fact verification."""
        is_long = video_format.lower() in ["longform", "16:9", "documentary"]
        target_dur = duration_sec if duration_sec > 0 else (480.0 if is_long else 42.0)
        
        pause_rule = (
            "- For 9:16 Shorts ONLY: DO NOT insert [PAUSE Xs] tags anywhere in the script. "
            "Pacing is driven by narration cadence and visual timing. No forced silence drops.\n"
            if not is_long else
            "- Long-Form only: natural dramatic pauses may appear as brief beats in direction notes, not as [PAUSE Xs] script tags.\n"
        )
        prompt = (
            f"You are the Lead Screenwriter for Tensor Outplay. Write a {int(target_dur)}-second script for topic: '{topic}'.\n"
            f"Format: {'16:9 Long-Form 6-Act Documentary' if is_long else '9:16 Short-Form High-Retention Beat'}.\n"
            f"Angle: {angle}\nHook: {hook}\n\n"
            f"Rules:\n"
            f"{pause_rule}"
            f"- Zero AI cliches or generic motivational speech.\n"
            f"- Strong sensory contrast and visceral details.\n"
            f"- End with an open dilemma or Question-Lock countdown that forces viewers to comment.\n"
            f"- Shorts: target {int(target_dur / 2.5)} or more distinct beat lines (1 per 2.5s max).\n"
            f"- Return strict JSON with keys: 'hook_line', 'body_paragraphs' (list of strings), 'cta_line', 'full_script_text', 'shot_breakdown' (list of shot objects with shot_id, dur, beat)."
        )

        res = self.router.execute_text_completion("scriptwriting_and_hooks", prompt)
        content = res["content"]

        # Strip any [PAUSE Xs] tags that the LLM inserted against instructions (Shorts)
        if not is_long:
            content = re.sub(r"\[PAUSE\s+[\d.]+s?\]", "", content)

        data = {}
        match = re.search(r"\{.*\}", content, re.DOTALL)
        if match:
            try:
                data = json.loads(match.group(0))
            except Exception:
                pass

        # Strip PAUSE tags from parsed fields too (Shorts)
        if not is_long and data:
            def strip_pauses(text: str) -> str:
                return re.sub(r"\[PAUSE\s+[\d.]+s?\]", "", text).strip()
            if "full_script_text" in data:
                data["full_script_text"] = strip_pauses(data["full_script_text"])
            if "hook_line" in data:
                data["hook_line"] = strip_pauses(data["hook_line"])
            if "body_paragraphs" in data:
                data["body_paragraphs"] = [strip_pauses(p) for p in data["body_paragraphs"]]

        if not data.get("full_script_text"):
            hook_line = hook or f"{topic}. You still have seconds to act."
            cta_line = "What would you do? Pick one in the comments."
            if is_long:
                body = [
                    f"Act 1: The Ordinary Horizon — You don't panic right away, because the sensory horizon appears undisturbed.",
                    f"Act 2: The Physical Principle — Then every instrument on Earth registers the threshold. Gravity and light propagate at finite speeds.",
                    f"Act 3: The Mechanism & Anatomy — Thermal inertia buffers the immediate surface, while internal atmospheric pressure undergoes rapid re-equilibration.",
                    f"Act 4: Global Cascades — From orbital trajectories to power grids, the secondary systems decouple one by one.",
                    f"Act 5: The Climax — Survival is not determined by panic, but by the physics of heat retention and altitude.",
                    f"Act 6: The Long Winter — The surface stabilizes into a new equilibrium, leaving humanity with a permanent cosmic choice."
                ]
                # Long-Form: preserve natural dramatic pacing, NO Shorts-style forced pauses
                full_text = "\n\n".join([hook_line] + body + [cta_line])
                shots = [
                    {"shot_id": f"s{i+1:02d}", "dur": target_dur / 18, "beat": f"Scene {i+1} covering {topic}"}
                    for i in range(18)
                ]
            else:
                body = [
                    f"You don't panic right away, because the information hasn't reached your senses yet.",
                    f"Then every instrument on Earth picks up the signal. The physical threshold is crossed.",
                    f"It doesn't happen like in movies. There is no explosion. You just slowly run out of time."
                ]
                # Shorts: NO [PAUSE Xs] tags — pacing is driven by narration and visual timing only
                full_text = "\n\n".join([hook_line] + body + [cta_line])
                # 8 shots minimum for a ~40s Short; at least 1 beat per 3.5s
                shots = [
                    {"shot_id": "s001", "dur": 2.5, "beat": "Hook — MC morning routine interrupted"},
                    {"shot_id": "s002", "dur": 2.5, "beat": "Panic reaction — handsOnHead, dual rim, speedLines"},
                    {"shot_id": "s003", "dur": 3.0, "beat": "Earth rotating in space — drawOrbitalEarth active spinSpeed"},
                    {"shot_id": "s004", "dur": 3.0, "beat": "Earth STOPS — stopped=true at 35% of shot, inertia vector"},
                    {"shot_id": "s005", "dur": 3.0, "beat": "Jake & Maya crouching shock — panLeft camera, shockwave dust"},
                    {"shot_id": "s006", "dur": 3.0, "beat": "Kinetic debris shrapnel — impact cam, Lichtenberg particles"},
                    {"shot_id": "s007", "dur": 3.5, "beat": "Earth tsunami surge — drawOrbitalEarth tsunamiSurge overlay"},
                    {"shot_id": "s008", "dur": 2.5, "beat": "Countdown clock — MC standing, rem.toFixed(1)s display"},
                    {"shot_id": "s009", "dur": 3.0, "beat": "Momentum reversal — reverse speedLines, impact cam"},
                    {"shot_id": "s010", "dur": 3.5, "beat": "bigFace CTA — reaction close-up, orbital hairline rings, Zero-Box editorial CTA"}
                ]

            data = {
                "hook_line": hook_line,
                "body_paragraphs": body,
                "cta_line": cta_line,
                "full_script_text": full_text,
                "shot_breakdown": shots
            }

        claims_to_check = [data["hook_line"]] + data.get("body_paragraphs", [])
        verification = self.verify_facts_and_physics(topic, claims_to_check)
        storyboard = self.generate_storyboard(topic, video_format, data.get("shot_breakdown", []))

        return ScriptPackage(
            title=topic,
            video_format="longform" if is_long else "short",
            target_duration_sec=target_dur,
            hook_line=data.get("hook_line", hook),
            body_paragraphs=data.get("body_paragraphs", []),
            cta_line=data.get("cta_line", "What do you do?"),
            full_script_text=data.get("full_script_text", ""),
            factual_citations=verification.get("citations", []),
            unverified_claims=verification.get("unverified", []),
            shot_breakdown=data.get("shot_breakdown", []),
            storyboard=storyboard
        )
