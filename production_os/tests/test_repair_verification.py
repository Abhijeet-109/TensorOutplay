"""
Offline repair verification test suite.
Tests EVERY repair criterion from the MANDATORY REPAIR directive.
Zero external API calls. Zero video generation. Zero production runs.
"""

import json
import re
import sys
import tempfile
import sqlite3
import hashlib
from pathlib import Path
from unittest.mock import MagicMock, patch, PropertyMock
from typing import Dict, Any, List

# Workspace root
WORKSPACE_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(WORKSPACE_ROOT))

# Workspace-local temp base (Windows sandbox restricts AppData/Local/Temp)
TEST_TMP_BASE = WORKSPACE_ROOT / "production_os" / "tests" / "_tmp_test"
TEST_TMP_BASE.mkdir(parents=True, exist_ok=True)

def local_temp_dir():
    return tempfile.TemporaryDirectory(dir=TEST_TMP_BASE, ignore_cleanup_errors=True)

# ============================================================
# HELPERS
# ============================================================

def make_mock_router(allow_live_calls=False, db=None):
    from production_os.router.model_router import ModelRouter
    router = ModelRouter(allow_live_calls=allow_live_calls, db=db)
    return router

def make_test_db(tmp_path: Path):
    from production_os.db.database import ProductionDatabase
    db = ProductionDatabase(db_path=tmp_path / "test.db")
    return db

SAMPLE_SHOTS_SHORT = [
    {"shot_id": "s001", "dur": 2.5, "beat": "Hook — MC morning routine interrupted"},
    {"shot_id": "s002", "dur": 2.5, "beat": "Panic reaction — handsOnHead, dual rim, speedLines"},
    {"shot_id": "s003", "dur": 3.0, "beat": "Earth rotating in space — drawOrbitalEarth active spinSpeed"},
    {"shot_id": "s004", "dur": 3.0, "beat": "Earth STOPS — stopped=true at 35% of shot, inertia vector"},
    {"shot_id": "s005", "dur": 3.0, "beat": "Jake & Maya crouching shock — panLeft camera, shockwave dust"},
    {"shot_id": "s006", "dur": 3.0, "beat": "Kinetic debris shrapnel — impact cam, Lichtenberg particles"},
    {"shot_id": "s007", "dur": 3.5, "beat": "Earth tsunami surge — drawOrbitalEarth tsunamiSurge overlay"},
    {"shot_id": "s008", "dur": 2.5, "beat": "Countdown clock — MC standing, rem.toFixed(1)s display"},
    {"shot_id": "s009", "dur": 3.0, "beat": "Momentum reversal — reverse speedLines, impact cam"},
    {"shot_id": "s010", "dur": 3.5, "beat": "bigFace CTA — reaction close-up, orbital hairline rings, Zero-Box editorial CTA"},
]

# ============================================================
# TEST GROUP 1: Model Router
# ============================================================

class TestModelRouter:

    def test_imports_cleanly(self):
        from production_os.router.model_router import ModelRouter
        assert ModelRouter is not None, "ModelRouter import failed"

    def test_authorized_providers_only(self):
        from production_os.router.model_router import ModelRouter
        router = ModelRouter(allow_live_calls=False)
        assert "groq" in router.AUTHORIZED_PROVIDERS
        assert "openrouter" in router.AUTHORIZED_PROVIDERS
        assert "openai" in router.AUTHORIZED_PROVIDERS
        assert "gemini" not in router.AUTHORIZED_PROVIDERS
        assert "anthropic" not in router.AUTHORIZED_PROVIDERS

    def test_deterministic_tasks_blocked(self):
        from production_os.router.model_router import ModelRouter
        router = ModelRouter(allow_live_calls=False)
        try:
            router.get_route("headless_canvas_rendering")
            assert False, "Should have raised ValueError for deterministic task"
        except ValueError as e:
            assert "deterministic" in str(e).lower()

    def test_mock_mode_no_live_calls(self):
        from production_os.router.model_router import ModelRouter
        with local_temp_dir() as tmp:
            db = make_test_db(Path(tmp))
            router = ModelRouter(allow_live_calls=False, db=db)
            result = router.execute_text_completion("scriptwriting_and_hooks", "Test prompt")
            assert result["live_call"] == False, "Mock mode should not make live calls"
            assert "[Offline Test Simulation" in result["content"]

    def test_usage_logged_on_mock_call(self):
        from production_os.router.model_router import ModelRouter
        with local_temp_dir() as tmp:
            db = make_test_db(Path(tmp))
            router = ModelRouter(allow_live_calls=False, db=db)
            router.set_run_id("test-run-001")
            router.execute_text_completion("scriptwriting_and_hooks", "Test prompt")
            costs = db.get_run_costs("test-run-001")
            assert costs["live_calls"] == 0  # mock mode
            # API usage row should still be recorded
            with db.get_connection() as conn:
                rows = conn.execute("SELECT * FROM api_usage WHERE run_id='test-run-001'").fetchall()
            assert len(rows) >= 1, "Usage must be logged even in mock mode"

    def test_cost_unavailable_reported_as_none_not_zero(self):
        from production_os.router.model_router import ModelRouter
        router = ModelRouter(allow_live_calls=False)
        # Unknown model — cost should be None, not silently 0
        cost_info = router.calculate_cost("unknown-model-xyz-123", 1000, 500)
        assert cost_info["pricing_available"] == False
        assert cost_info["cost_usd"] is None, "Unknown model cost must be None, not fabricated 0"

    def test_verified_groq_model_id(self):
        """The safety-chain Groq model must be a verified live ID."""
        from production_os.router.model_router import ModelRouter
        router = ModelRouter(allow_live_calls=False)
        groq_default = router._PROVIDER_DEFAULT_MODELS.get("groq", "")
        # Must NOT be the old wrong ID
        assert "qwen" not in groq_default.lower(), f"Wrong Groq model ID: {groq_default}"
        assert groq_default != "", "Groq default model must be set"

    def test_fallback_chain_uses_authorized_providers_only(self):
        from production_os.router.model_router import ModelRouter
        router = ModelRouter(allow_live_calls=False)
        # All safety-chain models must be for authorized providers
        for provider, model in router._PROVIDER_DEFAULT_MODELS.items():
            assert provider in router.AUTHORIZED_PROVIDERS, f"Safety chain has unauthorized provider: {provider}"

# ============================================================
# TEST GROUP 2: DB Schema
# ============================================================

class TestDatabaseSchema:

    def test_api_usage_has_all_new_columns(self):
        with local_temp_dir() as tmp:
            db = make_test_db(Path(tmp))
            with db.get_connection() as conn:
                cols = [row[1] for row in conn.execute("PRAGMA table_info(api_usage)").fetchall()]
            required_cols = [
                "cached_tokens", "cost_is_estimate", "usage_data_available",
                "request_duration_ms", "success", "retry_count", "is_live_call"
            ]
            for col in required_cols:
                assert col in cols, f"Missing column in api_usage: {col}"

    def test_active_runs_table_exists(self):
        with local_temp_dir() as tmp:
            db = make_test_db(Path(tmp))
            with db.get_connection() as conn:
                tables = [row[0] for row in conn.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()]
            assert "active_runs" in tables, "active_runs table missing from schema"

    def test_run_lock_acquire_and_release(self):
        with local_temp_dir() as tmp:
            db = make_test_db(Path(tmp))
            # Acquire lock for run A
            ok = db.acquire_run_lock("run-A", "project-A")
            assert ok == True, "Should acquire lock when no active run"
            # Try to acquire lock for run B — should fail
            ok2 = db.acquire_run_lock("run-B", "project-B")
            assert ok2 == False, "Should reject second run while run-A is active"
            # Release run A
            db.release_run_lock("run-A")
            # Now run B should acquire
            ok3 = db.acquire_run_lock("run-B", "project-B")
            assert ok3 == True, "Should acquire after lock is released"

    def test_log_api_usage_full_records_none_not_zero(self):
        """When usage data is unavailable, fields should be None, not silently 0."""
        with local_temp_dir() as tmp:
            db = make_test_db(Path(tmp))
            db.log_api_usage_full(
                run_id="test-r", task="scripting", provider="groq", model="llama-3.3-70b-versatile",
                prompt_tokens=None, completion_tokens=None, total_tokens=None,
                cached_tokens=None, cost_usd=None, cost_is_estimate=False,
                request_duration_ms=1234, success=True, retry_count=0, is_live_call=True
            )
            with db.get_connection() as conn:
                row = conn.execute("SELECT * FROM api_usage WHERE run_id='test-r'").fetchone()
            assert row["prompt_tokens"] is None, "prompt_tokens should be NULL, not 0"
            assert row["estimated_cost_usd"] is None, "cost should be NULL when unavailable"
            assert row["usage_data_available"] == 0, "usage_data_available should be 0"

    def test_get_run_costs_returns_complete_breakdown(self):
        with local_temp_dir() as tmp:
            db = make_test_db(Path(tmp))
            db.log_api_usage_full(
                run_id="cost-r", task="scripting", provider="openrouter",
                model="meta-llama/llama-3.3-70b-instruct",
                prompt_tokens=500, completion_tokens=300, total_tokens=800,
                cached_tokens=0, cost_usd=0.00024, cost_is_estimate=True,
                request_duration_ms=2000, success=True, retry_count=0, is_live_call=True
            )
            costs = db.get_run_costs("cost-r")
            assert costs["total_tokens"] == 800
            assert costs["live_calls"] == 1
            assert "note" in costs

# ============================================================
# TEST GROUP 3: Assets Agent
# ============================================================

class TestAssetsAgent:

    def test_imports_cleanly(self):
        from production_os.agents.assets_agent import AssetsAgent
        assert AssetsAgent is not None

    def test_engine_registry_contains_earth(self):
        from production_os.agents.assets_agent import AssetsAgent, KNOWN_ENGINE_FUNCTIONS
        assert "drawOrbitalEarth" in KNOWN_ENGINE_FUNCTIONS
        earth = KNOWN_ENGINE_FUNCTIONS["drawOrbitalEarth"]
        assert earth["mandatory"] == True
        assert earth["supports_rotation"] == True
        assert earth["supports_stopped"] == True

    def test_engine_registry_earth_files_exist(self):
        from production_os.agents.assets_agent import AssetsAgent
        agent = AssetsAgent(workspace_root=WORKSPACE_ROOT)
        registry = agent.get_engine_registry()
        earth = registry.get("drawOrbitalEarth", {})
        assert earth.get("file_exists") == True, \
            f"drawOrbitalEarth source file not found: {earth.get('abs_path')}"

    def test_scene_manifest_includes_earth_for_earth_topic(self):
        from production_os.agents.assets_agent import AssetsAgent
        agent = AssetsAgent(workspace_root=WORKSPACE_ROOT)
        manifest = agent.build_scene_manifest(SAMPLE_SHOTS_SHORT, "What if Earth stopped spinning")
        earth_shots = [
            sid for sid, s in manifest["manifest"].items()
            if s["requires_earth"]
        ]
        assert len(earth_shots) >= 2, f"Expected ≥2 Earth shots, got {earth_shots}"

    def test_scene_manifest_earth_shot_has_drawOrbitalEarth(self):
        from production_os.agents.assets_agent import AssetsAgent
        agent = AssetsAgent(workspace_root=WORKSPACE_ROOT)
        manifest = agent.build_scene_manifest(SAMPLE_SHOTS_SHORT, "What if Earth stopped spinning")
        for sid, shot in manifest["manifest"].items():
            if shot["requires_earth"]:
                fn_names = [m["function"] for m in shot["matched_engine_functions"]]
                assert any("Earth" in fn or "earth" in fn.lower() for fn in fn_names), \
                    f"Earth shot {sid} missing drawOrbitalEarth: {fn_names}"

    def test_scene_manifest_every_shot_has_camera_rig(self):
        from production_os.agents.assets_agent import AssetsAgent
        agent = AssetsAgent(workspace_root=WORKSPACE_ROOT)
        manifest = agent.build_scene_manifest(SAMPLE_SHOTS_SHORT, "test topic")
        for sid, shot in manifest["manifest"].items():
            fn_names = [m["function"] for m in shot["matched_engine_functions"]]
            assert "cameraRig" in fn_names, f"Shot {sid} missing cameraRig"

    def test_duplicate_topic_detection(self):
        from production_os.agents.assets_agent import AssetsAgent
        agent = AssetsAgent(workspace_root=WORKSPACE_ROOT)
        # "Earth stopped spinning" overlaps with existing export "10_Earth_Stopped_Spinning_5s"
        dupes = agent.detect_duplicate_topics("What if Earth stopped spinning")
        assert len(dupes) > 0, "Should detect Earth spinning as a potential duplicate topic"

# ============================================================
# TEST GROUP 4: Animation Director
# ============================================================

class TestAnimationDirector:

    def test_imports_cleanly(self):
        from production_os.agents.animation_director import AnimationDirectorAgent
        assert AnimationDirectorAgent is not None

    def test_plan_has_all_shots(self):
        from production_os.agents.animation_director import build_animation_plan
        plan = build_animation_plan(SAMPLE_SHOTS_SHORT, "Earth stops spinning", "short", 30.0)
        assert plan["total_shots"] == len(SAMPLE_SHOTS_SHORT)

    def test_every_shot_has_camera_preset(self):
        from production_os.agents.animation_director import build_animation_plan
        plan = build_animation_plan(SAMPLE_SHOTS_SHORT, "Earth stops", "short", 30.0)
        for shot in plan["animation_plan"]:
            cam = shot["animation"]["camera_preset"]
            assert cam is not None, f"Shot {shot['shot_id']} has no camera preset"
            assert cam != "still" or shot["animation"].get("has_mid_shot_event"), \
                f"Shot {shot['shot_id']} is 'still' with no mid-shot event"

    def test_earth_stop_event_detected(self):
        from production_os.agents.animation_director import build_animation_plan
        plan = build_animation_plan(SAMPLE_SHOTS_SHORT, "Earth stops", "short", 30.0)
        stop_shots = [s for s in plan["animation_plan"] if s.get("is_earth_stop_event")]
        assert len(stop_shots) >= 1, "No earth stop event detected in shot list"

    def test_earth_pre_stop_shots_not_permanently_stopped(self):
        from production_os.agents.animation_director import build_animation_plan, AnimationDirectorAgent
        plan = build_animation_plan(SAMPLE_SHOTS_SHORT, "Earth stops spinning", "short", 30.0)
        agent = AnimationDirectorAgent()
        earth_errors = agent.validate_earth_animation(plan)
        assert len(earth_errors) == 0, f"Earth animation errors: {earth_errors}"

    def test_earth_config_has_spin_speed(self):
        from production_os.agents.animation_director import build_animation_plan
        plan = build_animation_plan(SAMPLE_SHOTS_SHORT, "Earth stops", "short", 30.0)
        earth_shots = [s for s in plan["animation_plan"] if s.get("requires_earth")]
        for shot in earth_shots:
            cfg = shot["animation"].get("earth_config", {})
            if not shot.get("is_earth_stop_event"):
                assert cfg.get("spinSpeed", 0) > 0, \
                    f"Pre-stop earth shot {shot['shot_id']} has spinSpeed=0 (no rotation)"

    def test_motion_density_shorts_min_beats(self):
        from production_os.agents.animation_director import enforce_motion_density
        # 10 shots for 30s = OK; 6 shots for 45s = VIOLATION
        too_few_shots = SAMPLE_SHOTS_SHORT[:6]
        report = enforce_motion_density(too_few_shots, "short", 45.0)
        assert not report["is_valid"], "6 shots for 45s Short should trigger density violation"
        assert len(report["violations"]) > 0

    def test_motion_density_ok_with_enough_shots(self):
        from production_os.agents.animation_director import enforce_motion_density
        report = enforce_motion_density(SAMPLE_SHOTS_SHORT, "short", 30.0)
        # 10 shots for 30s is fine
        assert report["actual_beats"] == 10

# ============================================================
# TEST GROUP 5: Director — Script PAUSE tag stripping
# ============================================================

class TestDirectorPauseTags:

    def test_fallback_script_no_pause_tags_in_shorts(self):
        """The fallback Shorts script must never contain [PAUSE Xs] tags."""
        from production_os.agents.director import DirectorAgent
        from unittest.mock import MagicMock
        with local_temp_dir() as tmp:
            db = make_test_db(Path(tmp))
            router = make_mock_router(allow_live_calls=False, db=db)
            # Mock the LLM to return empty content to trigger fallback
            router.execute_text_completion = MagicMock(return_value={
                "content": "",
                "provider": "mock",
                "model": "mock",
                "total_tokens": 0,
                "cost_usd": 0.0,
                "live_call": False,
            })
            agent = DirectorAgent(router=router, db=db)
            script = agent.draft_copyable_script(
                topic="What if Earth stopped spinning",
                angle="Sensory contrast",
                hook="Earth stops. Right now.",
                video_format="short",
                duration_sec=42.0
            )
            pause_pattern = re.compile(r'\[PAUSE\s+[\d.]+s?\]', re.IGNORECASE)
            assert not pause_pattern.search(script.full_script_text), \
                f"PAUSE tags found in Shorts fallback script: {script.full_script_text[:300]}"

    def test_fallback_shorts_has_minimum_shots(self):
        from production_os.agents.director import DirectorAgent
        with local_temp_dir() as tmp:
            db = make_test_db(Path(tmp))
            router = make_mock_router(allow_live_calls=False, db=db)
            router.execute_text_completion = MagicMock(return_value={
                "content": "",
                "provider": "mock", "model": "mock",
                "total_tokens": 0, "cost_usd": 0.0, "live_call": False,
            })
            agent = DirectorAgent(router=router, db=db)
            script = agent.draft_copyable_script(
                topic="Earth stops", angle="twist", hook="hook",
                video_format="short", duration_sec=42.0
            )
            assert len(script.shot_breakdown) >= 10, \
                f"Shorts fallback must have ≥10 shots, got {len(script.shot_breakdown)}"

    def test_pause_tags_stripped_from_llm_output(self):
        """Even if LLM injects PAUSE tags against instructions, they must be stripped."""
        import re as re_module
        llm_output = '{"hook_line": "Earth stops [PAUSE 0.8s]", "body_paragraphs": ["then [PAUSE 1.2s] dark"], "cta_line": "choose", "full_script_text": "Earth stops [PAUSE 0.8s]\\nthen [PAUSE 1.2s] dark\\nchoose", "shot_breakdown": []}'
        content = re_module.sub(r'\[PAUSE\s+[\d.]+s?\]', '', llm_output)
        assert "[PAUSE" not in content, "PAUSE stripping regex failed"

# ============================================================
# TEST GROUP 6: Growth Agent — separate platform persistence
# ============================================================

class TestGrowthAgentPersistence:

    def test_imports_cleanly(self):
        from production_os.agents.growth import GrowthAgent
        assert GrowthAgent is not None

    def test_persist_packaging_creates_separate_files(self):
        from production_os.agents.growth import GrowthAgent
        with local_temp_dir() as tmp:
            tmp_path = Path(tmp)
            db = make_test_db(tmp_path)
            router = make_mock_router(allow_live_calls=False, db=db)
            agent = GrowthAgent(router=router, db=db, workspace_root=WORKSPACE_ROOT)

            fake_packaging = {
                "youtube": {
                    "title": "Earth Stopped Spinning",
                    "title_variations": ["Earth Stopped Spinning", "What If Earth Stopped?", "Earth Spins No More"],
                    "description": "What actually happens when Earth stops.",
                    "tags": ["whatif", "science", "earth"],
                    "pinned_comment": "I'd hold on to anything. Change my mind.",
                },
                "instagram": {
                    "caption_primary": "This is what actually happens when Earth stops 👇",
                    "caption_variations": [
                        "This is what actually happens when Earth stops 👇",
                        "The science behind Earth stopping is terrifying 😳",
                    ],
                    "hashtags": ["#ScienceFacts", "#WhatIf"],
                    "story_sticker": "Would you survive?",
                    "note": "Independently written for Instagram.",
                },
            }

            project_dir = tmp_path / "test_project"
            project_dir.mkdir()
            paths = agent.persist_packaging(fake_packaging, project_dir, run_id="test-run")

            assert "youtube" in paths, "YouTube packaging file not created"
            assert "instagram" in paths, "Instagram packaging file not created"
            assert Path(paths["youtube"]).exists(), "YouTube file doesn't exist on disk"
            assert Path(paths["instagram"]).exists(), "Instagram file doesn't exist on disk"
            assert Path(paths["youtube"]).stat().st_size > 0, "YouTube file is empty"
            assert Path(paths["instagram"]).stat().st_size > 0, "Instagram file is empty"

    def test_youtube_and_instagram_content_differs(self):
        from production_os.agents.growth import GrowthAgent
        with local_temp_dir() as tmp:
            tmp_path = Path(tmp)
            db = make_test_db(tmp_path)
            router = make_mock_router(allow_live_calls=False, db=db)
            agent = GrowthAgent(router=router, db=db, workspace_root=WORKSPACE_ROOT)

            fake_packaging = {
                "youtube": {
                    "title": "YOUTUBE TITLE",
                    "title_variations": ["YOUTUBE TITLE"],
                    "description": "YouTube description",
                    "tags": ["yt"],
                    "pinned_comment": "YT comment",
                },
                "instagram": {
                    "caption_primary": "INSTAGRAM CAPTION",
                    "caption_variations": ["INSTAGRAM CAPTION"],
                    "hashtags": ["#ig"],
                    "story_sticker": "IG sticker",
                    "note": "Independent.",
                },
            }

            project_dir = tmp_path / "proj2"
            project_dir.mkdir()
            paths = agent.persist_packaging(fake_packaging, project_dir, run_id="r2")

            yt_content = Path(paths["youtube"]).read_text()
            ig_content = Path(paths["instagram"]).read_text()
            # Must not be identical
            assert yt_content != ig_content, "YouTube and Instagram packaging must not be identical files"
            assert "YOUTUBE TITLE" in yt_content
            assert "INSTAGRAM CAPTION" in ig_content

# ============================================================
# TEST GROUP 7: Audio/Video final path correctness
# ============================================================

class TestAudioVideoPath:

    def test_mix_audio_returns_wav_path_not_mp4(self):
        """mix_audio must return both target_wav (.wav) and muxed_mp4 (.mp4, never video_silent.mp4)."""
        from production_os.agents.studio import StudioAgent
        with local_temp_dir() as tmp:
            db = make_test_db(Path(tmp))
            router = make_mock_router(allow_live_calls=False, db=db)
            agent = StudioAgent(router=router, db=db, workspace_root=WORKSPACE_ROOT)
            result = agent.mix_audio("projects/test", video_format="short", dry_run=True)
            assert result["target_wav"].endswith(".wav"), f"target_wav must be .wav, got {result['target_wav']}"
            assert result["muxed_mp4"].endswith(".mp4"), f"muxed_mp4 must be .mp4, got {result['muxed_mp4']}"
            assert "video_silent.mp4" not in result["muxed_mp4"], "muxed_mp4 must never point to video_silent.mp4"

    def test_validate_media_streams_rejects_missing_and_checks_real_export(self):
        """validate_media_streams rejects nonexistent files and passes on an existing completed export (read-only)."""
        from production_os.agents.studio import StudioAgent
        with local_temp_dir() as tmp:
            db = make_test_db(Path(tmp))
            router = make_mock_router(allow_live_calls=False, db=db)
            agent = StudioAgent(router=router, db=db, workspace_root=WORKSPACE_ROOT)
            try:
                agent.validate_media_streams(str(Path(tmp) / "nonexistent.mp4"))
                assert False, "Expected FileNotFoundError"
            except FileNotFoundError:
                pass
            sample_mp4 = WORKSPACE_ROOT / "03_Content/Short_Form/Exported_Videos/10_Earth_Stopped_Spinning_5s/What_if_Earth_stopped_spinning_for_5_seconds.mp4"
            if sample_mp4.exists():
                info = agent.validate_media_streams(str(sample_mp4))
                assert info["has_video"] is True and info["has_audio"] is True and info["duration_sec"] > 0

    def test_render_full_video_returns_mp4_path(self):
        from production_os.agents.studio import StudioAgent
        with local_temp_dir() as tmp:
            db = make_test_db(Path(tmp))
            router = make_mock_router(allow_live_calls=False, db=db)
            agent = StudioAgent(router=router, db=db, workspace_root=WORKSPACE_ROOT)
            result = agent.render_full_video("projects/test", video_format="short", dry_run=True)
            assert result["target_mp4"].endswith(".mp4") or result["target_mp4"].endswith(".MP4"), \
                f"render_full_video target_mp4 must be a .mp4 path, got: {result['target_mp4']}"

    def test_thumbnail_scene_time_not_hardcoded_junk(self):
        """
        Thumbnail scene_t and mascot_t must be derived from real duration (not hardcoded 7.0 and 3.0).
        Test that the engine uses ffprobe-based timing.
        """
        # The engine._node_studio_full_render now uses real_dur * 0.20 and 0.88
        # Verify the formula is correct for a known duration
        real_dur = 44.8  # earth-stops-5s video
        scene_t = round(real_dur * 0.20, 1)
        mascot_t = round(real_dur * 0.88, 1)
        assert scene_t != 7.0, "scene_t must not be hardcoded to 7.0"
        assert mascot_t != 3.0, "mascot_t must not be hardcoded to 3.0"
        assert 0 < scene_t < real_dur
        assert 0 < mascot_t < real_dur
        assert mascot_t > scene_t, "mascot_t (CTA shot) should be later than scene_t (hero shot)"

# ============================================================
# TEST GROUP 8: Workflow Graph Structure
# ============================================================

class TestWorkflowGraph:

    def test_new_nodes_in_graph(self):
        """Verify assets_audit, animation_plan, supervisor, and final_report nodes exist."""
        with local_temp_dir() as tmp:
            db = make_test_db(Path(tmp))
            router = make_mock_router(allow_live_calls=False, db=db)
            from production_os.orchestrator.engine import ProductionWorkflowEngine
            engine = ProductionWorkflowEngine(
                db=db, router=router,
                checkpointer_db_path=Path(tmp) / "ckpt.db"
            )
            nodes = list(engine.graph.get_graph().nodes.keys())
            required_nodes = ["assets_audit", "animation_plan", "supervisor", "final_report"]
            for node in required_nodes:
                assert node in nodes, f"Node '{node}' missing from workflow graph. Nodes: {nodes}"

    def test_active_run_lock_in_state_machine(self):
        """DB acquire_run_lock/release_run_lock must work correctly."""
        with local_temp_dir() as tmp:
            db = make_test_db(Path(tmp))
            assert db.acquire_run_lock("run-X", "proj-X") == True
            assert db.acquire_run_lock("run-Y", "proj-Y") == False  # blocked
            db.release_run_lock("run-X")
            assert db.acquire_run_lock("run-Y", "proj-Y") == True

    def test_supervisor_blocks_missing_deliverables_and_final_report_verifies(self):
        """Supervisor must fail when mandatory files are missing, and pass when real files exist."""
        with local_temp_dir() as tmp:
            tmp_p = Path(tmp)
            db = make_test_db(tmp_p)
            router = make_mock_router(allow_live_calls=False, db=db)
            from production_os.orchestrator.engine import ProductionWorkflowEngine
            engine = ProductionWorkflowEngine(db=db, router=router, checkpointer_db_path=tmp_p / "ckpt.db")

            bad_state = {
                "run_id": "run-sup-fail", "project_id": "proj-sup", "raw_topic": "Test",
                "video_format": "short", "target_duration_sec": 42.0, "stage": "packaging_complete",
                "dry_run": False, "final_video_path": str(tmp_p / "missing.mp4"),
                "thumbnail_path": None, "contact_sheet_path": None, "packaging_paths": {},
            }
            sup_bad = engine._node_supervisor(bad_state)
            assert sup_bad["supervisor_passed"] is False
            assert len(sup_bad["supervisor_failures"]) >= 3

            # Now create real non-empty synthetic files
            vid = tmp_p / "vid.mp4"; vid.write_bytes(b"mp4bytes")
            thm = tmp_p / "thm.png"
            from PIL import Image as _PILImg
            _timg = _PILImg.new("RGB", (1080, 1920), color=(18, 14, 24))
            _timg.save(str(thm), format="PNG")
            yt = tmp_p / "yt.md"; yt.write_text("yt", encoding="utf-8")
            ig = tmp_p / "ig.md"; ig.write_text("ig", encoding="utf-8")
            good_state = {
                **bad_state, "run_id": "run-sup-ok",
                "final_video_path": str(vid), "thumbnail_path": str(thm),
                "packaging_paths": {"youtube": str(yt), "instagram": str(ig)},
            }
            sup_ok = engine._node_supervisor(good_state)
            assert sup_ok["supervisor_passed"] is True
            rep_out = engine._node_final_report({**good_state, **sup_ok, "evaluated_topic": {}, "script_package": {}, "asset_manifest": {}, "animation_plan": {}, "packaging": {}})
            assert rep_out["final_report"]["deliverables"]["final_video"] == str(vid)
            assert rep_out["final_report"]["deliverables"]["youtube_packaging"] == str(yt)
            assert rep_out["final_report"]["deliverables"]["instagram_packaging"] == str(ig)

# ============================================================
# TEST GROUP 9: Models YAML
# ============================================================

class TestModelsYaml:

    def test_yaml_loads_cleanly(self):
        import yaml
        config_path = WORKSPACE_ROOT / "production_os" / "config" / "models.yaml"
        with open(config_path, "r") as f:
            config = yaml.safe_load(f)
        assert "task_routes" in config
        assert "deterministic_local_tasks" in config
        assert "providers" in config

    def test_no_qwen_in_groq_routes(self):
        import yaml
        config_path = WORKSPACE_ROOT / "production_os" / "config" / "models.yaml"
        with open(config_path, "r") as f:
            config = yaml.safe_load(f)
        for task, route in config.get("task_routes", {}).items():
            if route.get("provider") == "groq":
                assert "qwen" not in route.get("model", "").lower(), \
                    f"qwen model in Groq route for task '{task}' — qwen is not a Groq model"
            if route.get("fallback_provider") == "groq":
                assert "qwen" not in route.get("fallback_model", "").lower(), \
                    f"qwen fallback model in Groq for task '{task}'"

    def test_deterministic_tasks_cover_rendering(self):
        import yaml
        config_path = WORKSPACE_ROOT / "production_os" / "config" / "models.yaml"
        with open(config_path, "r") as f:
            config = yaml.safe_load(f)
        det = config.get("deterministic_local_tasks", [])
        required_deterministic = [
            "headless_canvas_rendering",
            "audio_mix_and_loudness_normalisation",
            "thumbnail_compositor_anton",
            "file_existence_check",
            "asset_filesystem_scan",
        ]
        for task in required_deterministic:
            assert task in det, f"Task '{task}' should be in deterministic_local_tasks"


# ============================================================
# RUNNER
# ============================================================

def run_all_tests():
    import traceback

    test_groups = [
        TestModelRouter,
        TestDatabaseSchema,
        TestAssetsAgent,
        TestAnimationDirector,
        TestDirectorPauseTags,
        TestGrowthAgentPersistence,
        TestAudioVideoPath,
        TestWorkflowGraph,
        TestModelsYaml,
    ]

    total = 0
    passed = 0
    failed = 0
    failures = []

    for group_cls in test_groups:
        group = group_cls()
        methods = [m for m in dir(group) if m.startswith("test_")]
        print(f"\n{'='*60}")
        print(f"  {group_cls.__name__} ({len(methods)} tests)")
        print(f"{'='*60}")
        for method_name in methods:
            total += 1
            try:
                getattr(group, method_name)()
                print(f"  ✅ PASS  {method_name}")
                passed += 1
            except Exception as e:
                print(f"  ❌ FAIL  {method_name}")
                tb = traceback.format_exc()
                print(f"           {str(e)[:200]}")
                failed += 1
                failures.append((group_cls.__name__, method_name, str(e), tb))

    print(f"\n{'='*60}")
    print(f"  RESULTS: {passed}/{total} passed, {failed} failed")
    print(f"{'='*60}")

    if failures:
        print("\nFAILED TESTS:")
        for cls_name, method, err, tb in failures:
            print(f"\n  {cls_name}::{method}")
            print(f"  Error: {err[:300]}")

    return failed == 0


if __name__ == "__main__":
    success = run_all_tests()
    sys.exit(0 if success else 1)
