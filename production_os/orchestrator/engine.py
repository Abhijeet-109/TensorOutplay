import json
import sqlite3
import subprocess
from pathlib import Path
from typing import Dict, Any, List, Optional, TypedDict
from langgraph.graph import StateGraph, END
from langgraph.checkpoint.sqlite import SqliteSaver

from production_os.config.env import settings
from production_os.agents.director import DirectorAgent, ScriptPackage
from production_os.agents.studio import StudioAgent
from production_os.agents.growth import GrowthAgent
from production_os.agents.assets_agent import AssetsAgent
from production_os.agents.animation_director import AnimationDirectorAgent
from production_os.agents.scene_compiler import SceneCompiler
from production_os.agents.defect_registry import DefectRegistry
from production_os.agents.training_agent import TrainingVideoAgent
from production_os.db.database import ProductionDatabase
from production_os.router.model_router import ModelRouter

class ProductionState(TypedDict):
    run_id: str
    project_id: str
    raw_topic: str
    video_format: str           # "short" or "longform"
    target_duration_sec: float
    stage: str
    dry_run: bool

    # Director Outputs
    evaluated_topic: Optional[Dict[str, Any]]
    script_package: Optional[Dict[str, Any]]
    facts_verified: bool
    storyboard: Optional[Dict[str, Any]]

    # Assets & Animation Plan (new)
    asset_manifest: Optional[Dict[str, Any]]
    animation_plan: Optional[Dict[str, Any]]

    # Studio & Audio Outputs
    voiceover_path: Optional[str]
    voiceover_approved: bool
    contact_sheet_path: Optional[str]
    contact_sheet_approved: bool
    full_render_completed: bool
    final_video_path: Optional[str]
    thumbnail_path: Optional[str]

    # Growth Outputs
    packaging: Optional[Dict[str, Any]]
    packaging_paths: Optional[Dict[str, str]]

    # Final Report & Supervisor
    final_report: Optional[Dict[str, Any]]
    supervisor_passed: Optional[bool]
    supervisor_failures: Optional[List[str]]
    supervisor_warnings: Optional[List[str]]

    # Human Approval Gates
    human_approved_script: Optional[bool]
    human_approved_video: Optional[bool]

    # Error & Rejection audit trail
    rejection_reason: Optional[str]


class ProductionWorkflowEngine:
    """LangGraph deterministic state machine with SqliteSaver persistent checkpointing,
    dynamic multi-format routing, Assets Agent, Animation Director, Supervisor,
    and verified final report with clickable file paths."""

    def __init__(self, db: ProductionDatabase, router: ModelRouter, checkpointer_db_path: Optional[Path] = None):
        self.db = db
        self.router = router
        self.director = DirectorAgent(router, db)
        self.studio = StudioAgent(router, db)
        self.growth = GrowthAgent(router, db)
        self.assets_agent = AssetsAgent(workspace_root=settings.workspace_root, db_path=settings.db_path)
        self.animation_director = AnimationDirectorAgent(router=router)
        self.scene_compiler = SceneCompiler(workspace_root=settings.workspace_root)

        ckpt_path = checkpointer_db_path or settings.checkpoints_db_path
        ckpt_path.parent.mkdir(parents=True, exist_ok=True)
        self.ckpt_conn = sqlite3.connect(str(ckpt_path), check_same_thread=False)
        self.checkpointer = SqliteSaver(self.ckpt_conn)
        self.checkpointer.setup()

        self.graph = self._build_graph()

    # ------------------------------------------------------------------
    # NODE: Research & Facts
    # ------------------------------------------------------------------
    def _node_research_and_facts(self, state: ProductionState) -> Dict[str, Any]:
        """Research node: loads live analytics and passes them to topic evaluation."""
        # Load structured analytics — real metrics only, no fabrication
        channel_metrics = None
        try:
            channel_metrics = self.growth.load_live_telemetry()
        except Exception:
            channel_metrics = None

        # Pass analytics into topic evaluation
        evaluated = self.director.evaluate_topic(
            state["raw_topic"],
            state.get("video_format", "short"),
            channel_metrics=channel_metrics
        )

        # Fact-check the topic claims
        claims = evaluated.get("claims", [])
        if not claims and evaluated.get("core_twist"):
            claims = [evaluated["core_twist"]]
        facts = self.director.verify_facts_and_physics(state["raw_topic"], claims)

        # Save session handoff for cold recovery
        self.db.save_session_handoff(
            project_id=state.get("project_id", ""),
            run_id=state["run_id"],
            current_stage="research_and_facts",
            state=dict(state),
            pending_actions=[]
        )

        return {
            "stage": "research_and_facts",
            "evaluated_topic": evaluated,
            "facts_verified": facts.get("verified", False)
        }

    # ------------------------------------------------------------------
    # NODE: Author Script
    # ------------------------------------------------------------------
    def _node_author_script(self, state: ProductionState) -> Dict[str, Any]:
        evaluated = state.get("evaluated_topic") or {}
        angle = evaluated.get("angle", "Sensory contrast")
        hook = evaluated.get("hook", f"{state['raw_topic']}. You still have seconds to act.")

        raw_fmt = state.get("video_format", "short").lower()
        is_long = raw_fmt in ["longform", "16:9", "documentary"]
        fmt = "longform" if is_long else "short"

        dur = state.get("target_duration_sec")
        if not dur or dur <= 0:
            dur = 480.0 if is_long else 42.0
        elif is_long and dur < 180.0:
            dur = 480.0
        elif not is_long and dur > 90.0:
            dur = 42.0

        script = self.director.draft_copyable_script(
            topic=state["raw_topic"],
            angle=angle,
            hook=hook,
            video_format=fmt,
            duration_sec=dur
        )
        self.db.record_run(state["run_id"], state["project_id"], "script_authored")
        return {
            "stage": "script_authored",
            "video_format": fmt,
            "target_duration_sec": dur,
            "script_package": script.model_dump(),
            "facts_verified": len(script.unverified_claims) == 0
        }

    # ------------------------------------------------------------------
    # NODE: Assets Agent (deterministic — no LLM)
    # ------------------------------------------------------------------
    def _node_assets_audit(self, state: ProductionState) -> Dict[str, Any]:
        """
        Deterministic asset scan and scene manifest generation.
        Identifies which engine functions to reuse for each shot.
        Zero LLM calls.
        """
        script_pkg = state.get("script_package") or {}
        shot_breakdown = script_pkg.get("shot_breakdown") or []
        topic = state["raw_topic"]
        project_id = state["project_id"]

        audit_result = self.assets_agent.run_full_audit(
            project_id=project_id,
            topic=topic,
            shot_breakdown=shot_breakdown,
        )
        self.db.record_run(state["run_id"], project_id, "assets_audited")
        return {
            "stage": "assets_audited",
            "asset_manifest": audit_result,
        }

    # ------------------------------------------------------------------
    # NODE: Animation Director (mostly deterministic, one optional LLM call)
    # ------------------------------------------------------------------
    def _node_animation_plan(self, state: ProductionState) -> Dict[str, Any]:
        """
        Builds the explicit per-shot animation plan.
        Enforces motion density rules, Earth rotation config, camera presets.
        """
        script_pkg = state.get("script_package") or {}
        shot_breakdown = script_pkg.get("shot_breakdown") or []
        topic = state["raw_topic"]
        fmt = state.get("video_format", "short")
        dur = state.get("target_duration_sec", 42.0)
        scene_manifest = (state.get("asset_manifest") or {}).get("scene_manifest")

        plan = self.animation_director.plan(
            shot_breakdown=shot_breakdown,
            topic=topic,
            video_format=fmt,
            total_duration_sec=dur,
            scene_manifest=scene_manifest,
        )

        # Validate Earth rotation
        earth_errors = self.animation_director.validate_earth_animation(plan)
        static_violations = self.animation_director.detect_static_holds(plan)

        self.db.record_run(state["run_id"], state["project_id"], "animation_planned")
        return {
            "stage": "animation_planned",
            "animation_plan": {
                **plan,
                "earth_validation_errors": earth_errors,
                "static_hold_violations": static_violations,
                "is_valid": len(earth_errors) == 0 and len(static_violations) == 0,
            }
        }

    # ------------------------------------------------------------------
    # NODE: Storyboard
    # ------------------------------------------------------------------
    def _node_author_storyboard(self, state: ProductionState) -> Dict[str, Any]:
        script_pkg = state.get("script_package") or {}
        fmt = state.get("video_format", "short")
        shots = script_pkg.get("shot_breakdown")
        storyboard = self.director.generate_storyboard(state["raw_topic"], fmt, shots=shots)
        self.db.record_storyboard(state["run_id"], storyboard)
        self.db.record_run(state["run_id"], state["project_id"], "storyboard_authored", status="paused_approval")
        return {
            "stage": "storyboard_authored",
            "storyboard": storyboard
        }

    # ------------------------------------------------------------------
    # NODE: Voiceover Ingestion
    # ------------------------------------------------------------------
    def _node_voiceover_ingestion(self, state: ProductionState) -> Dict[str, Any]:
        vo_path = state.get("voiceover_path")
        valid_vo = False
        if vo_path:
            p = Path(vo_path)
            resolved_p = p if p.is_absolute() else settings.workspace_root / p
            valid_vo = resolved_p.exists() and resolved_p.stat().st_size > 1024

        return {
            "stage": "voiceover_ingested" if valid_vo else "awaiting_voiceover",
            "voiceover_approved": valid_vo,
            "rejection_reason": None if valid_vo else "Audio file missing or empty"
        }

    # ------------------------------------------------------------------
    # NODE: Studio Build & Contact Sheet
    # ------------------------------------------------------------------
    def _node_studio_build_and_sheet(self, state: ProductionState) -> Dict[str, Any]:
        fmt = state.get("video_format", "short")
        pipeline = self.studio.route_pipeline(fmt)
        self.studio.verify_assets_and_rigs(pipeline)
        proj_path = f"projects/{state['project_id']}"
        proj_dir = self.studio._resolve_project_dir(proj_path, pipeline)
        dry_run = state.get("dry_run", False)

        # COMPILE PLAN TO CANVAS CODE: Bridges animation plan & asset manifest to scene JS & shots.json
        script_pkg = state.get("script_package") or {}
        asset_manifest = state.get("asset_manifest") or {}
        animation_plan = state.get("animation_plan") or {}
        if not dry_run and animation_plan:
            compile_result = self.scene_compiler.compile_project_scenes(
                project_dir=proj_dir,
                script_package=script_pkg,
                asset_manifest=asset_manifest,
                animation_plan=animation_plan,
                video_format=fmt,
                run_id=state.get('run_id')
            )
            # Register compiled artifacts
            for art_key in ('shots_file', 'scenes_file'):
                art_path = compile_result.get(art_key)
                if art_path:
                    self.db.register_artifact(state['run_id'], art_key, art_path)

        sheet_res = self.studio.render_contact_sheet(proj_path, video_format=fmt, dry_run=dry_run, force=True)

        if not dry_run and not sheet_res.get("verified", False):
            target_p = Path(sheet_res["target"])
            if not target_p.exists() or target_p.stat().st_size == 0:
                raise FileNotFoundError(f"Contact sheet failed to render at: {target_p}")

        self.db.record_run(state["run_id"], state["project_id"], "contact_sheet_generated", status="paused_approval")
        # Save durable session handoff for fresh-session recovery
        self.db.save_session_handoff(
            project_id=state["project_id"],
            run_id=state["run_id"],
            current_stage="contact_sheet_generated",
            state=dict(state),
            pending_actions=["approve_sheet"]
        )
        return {
            "stage": "contact_sheet_generated",
            "contact_sheet_path": sheet_res["target"] if (sheet_res.get("verified") or not dry_run) else None
        }

    # ------------------------------------------------------------------
    # NODE: Studio Full Render
    # ------------------------------------------------------------------
    def _node_studio_full_render(self, state: ProductionState) -> Dict[str, Any]:
        fmt = state.get("video_format", "short")
        proj_path = f"projects/{state['project_id']}"
        dry_run = state.get("dry_run", False)

        render_res = self.studio.render_full_video(proj_path, video_format=fmt, dry_run=dry_run)
        mix_res = self.studio.mix_audio(proj_path, video_format=fmt, dry_run=dry_run)

        if dry_run:
            self.db.record_run(state["run_id"], state["project_id"], "dry_run_render_inspected")
            return {
                "stage": "dry_run_render_inspected",
                "full_render_completed": False,
                "final_video_path": None,
                "thumbnail_path": None
            }

        # Independently verify audio and video physical artifacts
        mix_p = Path(mix_res["target_wav"])
        if not mix_p.exists() or mix_p.stat().st_size == 0:
            raise FileNotFoundError(f"Audio mix output missing or empty: {mix_p}")

        render_p = Path(render_res["target_mp4"])
        if not render_p.exists() or render_p.stat().st_size == 0:
            raise FileNotFoundError(f"Video render output missing or empty: {render_p}")

        muxed_p = Path(mix_res["muxed_mp4"])
        if not muxed_p.exists() or muxed_p.stat().st_size == 0:
            raise FileNotFoundError(f"Muxed video with audio missing or empty: {muxed_p}")

        dur = state.get("target_duration_sec") or (480.0 if fmt in ["longform", "16:9"] else 42.0)
        faded_mp4 = self.studio.apply_audio_tail_fade(str(muxed_p), duration_sec=dur, dry_run=False)
        if not Path(faded_mp4).exists() or Path(faded_mp4).stat().st_size == 0:
            raise FileNotFoundError(f"Faded master video missing or empty: {faded_mp4}")

        # Validate both video and audio streams exist on the final MP4
        stream_info = self.studio.validate_media_streams(faded_mp4)
        real_dur = stream_info.get("duration_sec", dur)

        scene_t = round(real_dur * 0.20, 1)
        mascot_t = round(real_dur * 0.88, 1)

        # Title lines from topic (not truncated junk like topic[:16])
        topic_words = state["raw_topic"].upper().split()
        line1 = " ".join(topic_words[:3]) if len(topic_words) >= 3 else state["raw_topic"].upper()
        line2 = " ".join(topic_words[3:6]) if len(topic_words) > 3 else "WHAT HAPPENS NEXT"

        thumb_out = (
            f"03_Content/Long_Form/Exported_Videos/{state['project_id']}/thumb_1920x1080.png"
            if fmt in ["longform", "16:9"] else
            f"03_Content/Short_Form/Exported_Videos/{state['project_id']}/thumb_1080x1920.png"
        )
        thumb_res = self.studio.generate_master_thumbnail(
            video_path=faded_mp4,
            scene_t=scene_t,
            mascot_t=mascot_t,
            line1=line1,
            line2=line2,
            accent="#ef4444",
            out_path=thumb_out,
            video_format=fmt,
            dry_run=False
        )

        self.db.record_run(state["run_id"], state["project_id"], "rendered_and_muxed")
        return {
            "stage": "rendered_and_muxed",
            "full_render_completed": True,
            "final_video_path": faded_mp4,
            "thumbnail_path": thumb_res.get("thumbnail_path")
        }

    # ------------------------------------------------------------------
    # NODE: Growth Packaging (with separate file persistence)
    # ------------------------------------------------------------------
    def _node_growth_packaging(self, state: ProductionState) -> Dict[str, Any]:
        topic = state["raw_topic"]
        script_pkg = state.get("script_package") or {}
        hook = script_pkg.get("hook_line", f"{topic}.")
        cta = script_pkg.get("cta_line", "What do you do?")
        twist = (state.get("evaluated_topic") or {}).get("core_twist", "")

        pkg = self.growth.generate_packaging(topic, hook, cta, twist)

        # Persist to project directory (separate YT and IG files)
        pipeline = self.studio.route_pipeline(state.get("video_format", "short"))
        project_dir = self.studio._resolve_project_dir(f"projects/{state['project_id']}", pipeline)
        packaging_paths = self.growth.persist_packaging(pkg, project_dir, run_id=state["run_id"])

        return {
            "stage": "packaging_complete",
            "packaging": pkg,
            "packaging_paths": packaging_paths,
        }

    # ------------------------------------------------------------------
    # NODE: Supervisor — validates all mandatory deliverables
    # ------------------------------------------------------------------
    def _node_supervisor(self, state: ProductionState) -> Dict[str, Any]:
        """
        Independent technical Supervisor — validates the actual current-run deliverables.
        Checks:
        1. Run provenance — all artifacts registered to this run_id
        2. ffprobe stream validation — real video+audio streams
        3. Thumbnail dimensions and readability (with real image decoding)
        4. All required artifacts present
        5. No stale outputs from prior runs
        """
        import subprocess, json as _json
        run_id = state.get("run_id", "unknown")
        project_id = state.get("project_id", "unknown")
        fmt = state.get("video_format", "short")
        failures = []
        warnings = []
        passed = False

        def probe_media(path_str):
            try:
                res = subprocess.run(
                    ["ffprobe", "-v", "quiet", "-print_format", "json",
                     "-show_streams", "-show_format", path_str],
                    capture_output=True, text=True, timeout=20
                )
                return _json.loads(res.stdout) if res.returncode == 0 else {}
            except Exception:
                return {}

        try:
            # 1. Final video check
            video_path = state.get("final_video_path")
            dry_run = state.get("dry_run", False)
            if not video_path:
                failures.append("FAIL: final_video_path is None — render did not complete.")
            else:
                vp = Path(video_path)
                if not vp.exists():
                    failures.append(f"FAIL: Final video not found at {video_path}")
                elif vp.stat().st_size == 0:
                    failures.append(f"FAIL: Final video is empty (0 bytes)")
                else:
                    # If artifact is registered in DB, verify provenance
                    has_artifacts = bool(self.db.get_artifacts_for_run(run_id))
                    if has_artifacts and not self.db.is_artifact_from_run(video_path, run_id):
                        failures.append(
                            f"FAIL: {vp.name} is NOT registered to run {run_id}. "
                            f"This may be a stale output from a previous run."
                        )
                    # ffprobe stream validation (for real renders >= 10KB)
                    if vp.stat().st_size >= 10000:
                        probe = probe_media(str(vp))
                        streams = probe.get("streams", [])
                        video_streams = [s for s in streams if s.get("codec_type") == "video"]
                        audio_streams = [s for s in streams if s.get("codec_type") == "audio"]

                        if not video_streams:
                            failures.append("FAIL: No video stream found in final MP4.")
                        else:
                            vs = video_streams[0]
                            dur_v = float(vs.get("duration", 0) or probe.get("format", {}).get("duration", 0))
                            if dur_v < 1.0:
                                failures.append(f"FAIL: Video stream duration is only {dur_v:.1f}s — incomplete render.")
                            w, h = int(vs.get("width", 0)), int(vs.get("height", 0))
                            expected_vertical = fmt in ("short", "9:16")
                            if expected_vertical and w > h:
                                warnings.append(f"WARNING: Expected vertical (9:16) but got {w}x{h}.")
                            elif not expected_vertical and w < h:
                                warnings.append(f"WARNING: Expected horizontal (16:9) but got {w}x{h}.")

                        if not audio_streams:
                            failures.append("FAIL: No audio stream found in media file — video is silent.")
                        else:
                            as_ = audio_streams[0]
                            dur_a = float(as_.get("duration", 0) or probe.get("format", {}).get("duration", 0))
                            if dur_a < 1.0:
                                failures.append(f"FAIL: Audio stream duration is only {dur_a:.1f}s.")

            # 2. Thumbnail check with real image decoding and dimension validation
            thumb_path = state.get("thumbnail_path")
            if not thumb_path:
                failures.append("FAIL: No thumbnail generated — thumbnail_path is None.")
            else:
                tp = Path(thumb_path)
                if not tp.exists():
                    failures.append(f"FAIL: Thumbnail not found at {thumb_path}")
                elif tp.stat().st_size == 0:
                    failures.append(f"FAIL: Thumbnail is empty (0 bytes)")
                else:
                    try:
                        from PIL import Image
                        with Image.open(str(tp)) as img:
                            img.verify()
                        with Image.open(str(tp)) as img:
                            tw, th = img.size
                            if tw < 10 or th < 10:
                                failures.append(f"FAIL: Thumbnail dimensions too small: {tw}x{th}")
                            expected_vertical = fmt in ("short", "9:16")
                            if expected_vertical and tw > th:
                                warnings.append(f"WARNING: Thumbnail expected vertical but got {tw}x{th}")
                            elif not expected_vertical and tw < th:
                                warnings.append(f"WARNING: Thumbnail expected horizontal but got {tw}x{th}")
                    except Exception as decode_err:
                        failures.append(f"FAIL: Thumbnail image corrupted or failed decoding: {decode_err}")

            # 3. Contact sheet
            sheet_path = state.get("contact_sheet_path")
            if not sheet_path or not Path(sheet_path).exists():
                warnings.append("WARNING: Contact sheet not found.")

            # 4. Packaging validation (supports both nested GrowthAgent output and legacy structure)
            pkg = state.get("packaging")
            pkg_paths = state.get("packaging_paths") or {}
            if not pkg and not pkg_paths:
                failures.append("FAIL: No growth packaging generated.")
            elif pkg:
                yt_pkg = pkg.get("youtube") if isinstance(pkg.get("youtube"), dict) else pkg
                yt_title = yt_pkg.get("title") or yt_pkg.get("youtube_title")
                yt_desc = yt_pkg.get("description")
                yt_tags = yt_pkg.get("tags")

                if not yt_title:
                    failures.append("FAIL: Growth packaging missing YouTube title.")
                if not yt_desc:
                    failures.append("FAIL: Growth packaging missing YouTube description.")
                if not yt_tags:
                    failures.append("FAIL: Growth packaging missing YouTube tags.")

                ig_pkg = pkg.get("instagram")
                if ig_pkg and isinstance(ig_pkg, dict):
                    if not ig_pkg.get("caption_primary") and not ig_pkg.get("caption_variations"):
                        warnings.append("WARNING: Growth packaging missing Instagram caption.")

            passed = len(failures) == 0

        except Exception as unhandled_err:
            failures.append(f"FAIL: Unexpected supervisor exception: {unhandled_err}")
            passed = False

        finally:
            self.db.record_run(
                run_id, project_id,
                "supervisor_passed" if passed else "supervisor_failed",
                status="in_progress" if passed else "failed"
            )
            if not passed:
                try:
                    self.db.save_session_handoff(
                        project_id=project_id,
                        run_id=run_id,
                        current_stage="supervisor_failed",
                        state={
                            **{k: v for k, v in state.items() if isinstance(v, (str, int, float, bool, list, dict, type(None)))},
                            "supervisor_failures": failures,
                            "supervisor_warnings": warnings,
                        },
                        pending_actions=["review_failures", "manual_recovery"],
                    )
                except Exception as handoff_err:
                    failures.append(f"FAIL: Failed to persist failure handoff: {handoff_err}")
                finally:
                    try:
                        self.db.release_run_lock(run_id)
                    except Exception:
                        pass

        return {
            "stage": "supervisor_complete",
            "supervisor_passed": passed,
            "supervisor_failures": failures,
            "supervisor_warnings": warnings,
        }

    def _node_supervisor_failure_report(self, state: ProductionState) -> Dict[str, Any]:
        """
        Dedicated failure-report node. Always executed on supervisor failure so:
        - a durable failure report lands in the DB / handoff record
        - persistence is verified (does not silently swallow errors)
        - the run lock is confirmed released
        - the graph still terminates through a named node (not a silent END)
        """
        run_id = state.get("run_id", "unknown")
        project_id = state.get("project_id", "unknown")
        failures = state.get("supervisor_failures") or []
        warnings = state.get("supervisor_warnings") or []
        persistence_verified = False
        persistence_error = None

        failure_report = {
            "type": "supervisor_failure_report",
            "run_id": run_id,
            "project_id": project_id,
            "supervisor_failures": failures,
            "supervisor_warnings": warnings,
            "recovery_instructions": [
                "Review supervisor_failures for root causes.",
                "Check final video, thumbnail, and packaging completeness.",
                "Re-run from the failed stage after fixing the reported issue.",
            ],
        }
        try:
            self.db.record_run(run_id, project_id, "failure_report_saved", status="failed")
            self.db.save_session_handoff(
                project_id=project_id,
                run_id=run_id,
                current_stage="supervisor_failure_report",
                state={
                    **{k: v for k, v in state.items() if isinstance(v, (str, int, float, bool, list, dict, type(None)))},
                    "failure_report": failure_report,
                },
                pending_actions=["review_failures", "manual_recovery"],
            )
            # Verify persistence by reading back from database
            saved = self.db.get_latest_session_handoff(project_id)
            if not saved or saved.get("run_id") != run_id or saved.get("current_stage") != "supervisor_failure_report":
                raise RuntimeError(f"Session handoff verification failed for run {run_id}: record missing or mismatch")
            persistence_verified = True
        except Exception as e:
            persistence_verified = False
            persistence_error = str(e)
            failures.append(f"FAIL: Failure report persistence failed: {e}")
        finally:
            try:
                self.db.release_run_lock(run_id)
            except Exception:
                pass

        failure_report["persistence_verified"] = persistence_verified
        if persistence_error:
            failure_report["persistence_error"] = persistence_error
            # Non-negotiable: do not silently swallow database failures and report success
            raise RuntimeError(f"Verified persistence failure for run {run_id}: {persistence_error}")

        return {"final_report": failure_report, "persistence_verified": True}

    def _node_final_report(self, state: ProductionState) -> Dict[str, Any]:
        """
        Assembles the complete production report.
        Every path is verified on disk before being included.
        No invented links.
        """
        def verified_path(path_str: Optional[str]) -> Optional[str]:
            if not path_str:
                return None
            p = Path(path_str)
            if p.exists() and p.stat().st_size > 0:
                return str(p)
            return f"[NOT FOUND: {path_str}]"

        pkg_paths = state.get("packaging_paths") or {}
        script_pkg = state.get("script_package") or {}
        anim_plan = state.get("animation_plan") or {}
        asset_manifest = state.get("asset_manifest") or {}

        # API usage summary
        costs = self.db.get_run_costs(state["run_id"])

        # Build verified deliverables list
        deliverables = {
            "final_video": verified_path(state.get("final_video_path")),
            "thumbnail": verified_path(state.get("thumbnail_path")),
            "contact_sheet": verified_path(state.get("contact_sheet_path")),
            "youtube_packaging": verified_path(pkg_paths.get("youtube")),
            "instagram_packaging": verified_path(pkg_paths.get("instagram")),
            "combined_seo": verified_path(pkg_paths.get("combined")),
        }

        # Check for incomplete deliverables
        missing = [k for k, v in deliverables.items() if not v or "[NOT FOUND" in str(v)]

        report = {
            "run_id": state["run_id"],
            "project_id": state["project_id"],
            "topic": state["raw_topic"],
            "video_format": state.get("video_format"),
            "target_duration_sec": state.get("target_duration_sec"),

            # 1. Deliverables with verified paths
            "deliverables": deliverables,
            "missing_deliverables": missing,
            "completion_status": "complete" if not missing else "incomplete",

            # 2. Agent activity summary
            "agent_activity": {
                "director": {
                    "topic_evaluated": bool(state.get("evaluated_topic")),
                    "script_authored": bool(script_pkg),
                    "facts_verified": state.get("facts_verified"),
                    "unverified_claims": script_pkg.get("unverified_claims", []),
                    "factual_citations": script_pkg.get("factual_citations", []),
                },
                "assets_agent": {
                    "ran": bool(asset_manifest),
                    "engine_functions_available": asset_manifest.get("engine_functions", {}).get("available_on_disk", 0),
                    "scene_manifest_shots": len((asset_manifest.get("scene_manifest") or {}).get("manifest", {})),
                    "duplicate_topic_warning": asset_manifest.get("duplicate_topic_warning", []),
                },
                "animation_director": {
                    "ran": bool(anim_plan),
                    "total_shots_planned": anim_plan.get("total_shots", 0),
                    "earth_validation_errors": anim_plan.get("earth_validation_errors", []),
                    "static_hold_violations": anim_plan.get("static_hold_violations", []),
                    "density_report": anim_plan.get("density_report", {}),
                },
                "studio": {
                    "pipeline": self.studio.route_pipeline(state.get("video_format", "short")),
                    "render_completed": state.get("full_render_completed"),
                    "voiceover_path": state.get("voiceover_path"),
                },
                "growth": {
                    "packaging_generated": bool(state.get("packaging")),
                    "youtube_title": (state.get("packaging") or {}).get("youtube", {}).get("title"),
                    "ig_caption_primary": (state.get("packaging") or {}).get("instagram", {}).get("caption_primary"),
                    "packaging_persisted": bool(pkg_paths),
                },
                "supervisor": {
                    "passed": state.get("supervisor_passed"),
                    "failures": state.get("supervisor_failures", []),
                    "warnings": state.get("supervisor_warnings", []),
                },
            },

            # 3. API usage (external only, never Antigravity credits)
            "api_usage": {
                **costs,
                "note": "External provider API usage only (Groq/OpenRouter/OpenAI). Antigravity native model usage is not tracked here.",
            },
        }

        # Persist report to project dir
        try:
            pipeline = self.studio.route_pipeline(state.get("video_format", "short"))
            project_dir = self.studio._resolve_project_dir(f"projects/{state['project_id']}", pipeline)
            report_path = project_dir / "out" / "final_report.json"
            report_path.parent.mkdir(parents=True, exist_ok=True)
            report_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
            report["report_path"] = str(report_path)
        except Exception as e:
            report["report_path"] = f"[FAILED TO WRITE: {e}]"

        self.db.record_run(state["run_id"], state["project_id"], "completed", status="completed")
        self.db.release_run_lock(state["run_id"])
        # Update session handoff to completed
        self.db.save_session_handoff(
            project_id=state["project_id"],
            run_id=state["run_id"],
            current_stage="completed",
            state=dict(state),
            pending_actions=[]
        )

        return {
            "stage": "completed",
            "final_report": report,
            "packaging": state.get("packaging"),
        }

    # ------------------------------------------------------------------
    # Gate Conditionals
    # ------------------------------------------------------------------
    def _gate_script_approved(self, state: ProductionState) -> str:
        if state.get("human_approved_script") is True:
            return "voiceover_ingestion"
        return "pause_for_script_approval"

    def _gate_voiceover_provided(self, state: ProductionState) -> str:
        if state.get("voiceover_approved") is True:
            return "studio_build_and_sheet"
        return "pause_for_voiceover"

    def _gate_sheet_approved(self, state: ProductionState) -> str:
        if state.get("contact_sheet_approved") is True:
            return "studio_full_render"
        return "pause_for_sheet_approval"

    def _gate_video_approved(self, state: ProductionState) -> str:
        if state.get("human_approved_video") is True:
            return "growth_packaging"
        return "pause_for_video_approval"

    def _gate_supervisor(self, state: ProductionState) -> str:
        if state.get("supervisor_passed") is True:
            return "final_report"
        return "supervisor_failure_report"

    # ------------------------------------------------------------------
    # Graph Construction
    # ------------------------------------------------------------------
    def _build_graph(self) -> Any:
        workflow = StateGraph(ProductionState)

        workflow.add_node("research_and_facts", self._node_research_and_facts)
        workflow.add_node("author_script", self._node_author_script)
        workflow.add_node("assets_audit", self._node_assets_audit)          # NEW
        workflow.add_node("animation_plan", self._node_animation_plan)      # NEW
        workflow.add_node("author_storyboard", self._node_author_storyboard)
        workflow.add_node("voiceover_ingestion", self._node_voiceover_ingestion)
        workflow.add_node("studio_build_and_sheet", self._node_studio_build_and_sheet)
        workflow.add_node("studio_full_render", self._node_studio_full_render)
        workflow.add_node("growth_packaging", self._node_growth_packaging)
        workflow.add_node("supervisor", self._node_supervisor)              # NEW
        workflow.add_node("supervisor_failure_report", self._node_supervisor_failure_report)  # NEW
        workflow.add_node("final_report", self._node_final_report)          # NEW

        workflow.set_entry_point("research_and_facts")
        workflow.add_edge("research_and_facts", "author_script")
        workflow.add_edge("author_script", "assets_audit")        # Script → Assets (deterministic)
        workflow.add_edge("assets_audit", "animation_plan")        # Assets → Animation plan
        workflow.add_edge("animation_plan", "author_storyboard")   # Then storyboard for user review

        # Gate 1: Script + storyboard approval
        workflow.add_conditional_edges(
            "author_storyboard",
            self._gate_script_approved,
            {"voiceover_ingestion": "voiceover_ingestion", "pause_for_script_approval": END}
        )

        # Gate 2: Voiceover
        workflow.add_conditional_edges(
            "voiceover_ingestion",
            self._gate_voiceover_provided,
            {"studio_build_and_sheet": "studio_build_and_sheet", "pause_for_voiceover": END}
        )

        # Gate 3: Contact sheet
        workflow.add_conditional_edges(
            "studio_build_and_sheet",
            self._gate_sheet_approved,
            {"studio_full_render": "studio_full_render", "pause_for_sheet_approval": END}
        )

        # Gate 4: Final video
        workflow.add_conditional_edges(
            "studio_full_render",
            self._gate_video_approved,
            {"growth_packaging": "growth_packaging", "pause_for_video_approval": END}
        )

        # After growth packaging: supervisor validates everything
        workflow.add_edge("growth_packaging", "supervisor")

        # Supervisor gate: final report or failure-report node (never silent END)
        workflow.add_conditional_edges(
            "supervisor",
            self._gate_supervisor,
            {"final_report": "final_report", "supervisor_failure_report": "supervisor_failure_report"}
        )

        workflow.add_edge("supervisor_failure_report", END)
        workflow.add_edge("final_report", END)
        return workflow.compile(checkpointer=self.checkpointer)

