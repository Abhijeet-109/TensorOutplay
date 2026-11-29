"""
MANDATE COMPLIANCE VERIFICATION SUITE
Tests that verify all 24-section mandate requirements are actually implemented.

Covers:
A. Generic scene compilation (not Earth-hardcoded)
B. Run artifact provenance (stale output rejection)
C. Defect registry (capture → route → persist)
D. Training video agent (discovery → analysis → routing)
E. Analytics integration (channel_metrics → evaluate_topic)
F. Supervisor provenance check
G. Database new tables (run_artifacts, defects, training_videos)
H. SceneCompiler run-isolation (no direct project file overwrite)
"""

import sys
import os
import json
import uuid
import tempfile
import shutil
from pathlib import Path

# Add workspace to path
WS = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(WS))

PASS = 0
FAIL = 0

def check(label, cond, detail=""):
    global PASS, FAIL
    if cond:
        print(f"  [PASS] {label}")
        PASS += 1
    else:
        print(f"  [FAIL] {label}" + (f" — {detail}" if detail else ""))
        FAIL += 1


# ─────────────────────────────────────────────────────────────────────────────
# A. Generic Scene Compiler
# ─────────────────────────────────────────────────────────────────────────────
def test_generic_scene_compiler():
    print("\nA. Generic Scene Compiler — Non-Earth Topics")
    from production_os.agents.scene_compiler import SceneCompiler, GenericSceneCompiler

    with tempfile.TemporaryDirectory() as tmp:
        ws = Path(tmp)
        compiler = GenericSceneCompiler(workspace_root=ws)

        # Test with a human anatomy topic (NOT Earth)
        anim_plan = {
            "animation_plan": [
                {
                    "shot_id": "s001", "duration_sec": 3.5,
                    "beat": "Your heart beats 100,000 times a day",
                    "animation": {"camera_preset": "dollyIn", "transition_out": "cut",
                                  "mid_shot_events": ["blinkAt(lt)", "ecgMonitor()"],
                                  "has_mid_shot_event": True, "dual_rim": False,
                                  "layer_depth": "flat", "earth_config": {}},
                    "requires_earth": False, "is_earth_stop_event": False, "is_last_shot": False,
                },
                {
                    "shot_id": "s002", "duration_sec": 4.0,
                    "beat": "What if your heart suddenly stops beating?",
                    "animation": {"camera_preset": "impact", "transition_out": "cut",
                                  "mid_shot_events": ["blinkAt(lt)"],
                                  "has_mid_shot_event": True, "dual_rim": False,
                                  "layer_depth": "flat", "earth_config": {}},
                    "requires_earth": False, "is_earth_stop_event": False, "is_last_shot": False,
                },
                {
                    "shot_id": "s003", "duration_sec": 3.0,
                    "beat": "Comment below — would you survive?",
                    "animation": {"camera_preset": "holdFront", "transition_out": "cut",
                                  "mid_shot_events": [], "has_mid_shot_event": False,
                                  "dual_rim": False, "layer_depth": "flat", "earth_config": {}},
                    "requires_earth": False, "is_earth_stop_event": False, "is_last_shot": True,
                }
            ]
        }
        # Asset manifest with heart asset selected
        asset_manifest = {
            "scene_manifest": {
                "manifest": {
                    "s001": {
                        "matched_functions": [
                            {"function": "drawAnatomicalHeart", "file": "engine/longform.js", "reuse": True}
                        ]
                    },
                    "s002": {
                        "matched_functions": [
                            {"function": "ecgMonitor", "file": "engine/ui2d.js", "reuse": True}
                        ]
                    },
                    "s003": {"matched_functions": []}
                }
            }
        }
        script_pkg = {"title": "What If Your Heart Stopped?", "shot_breakdown": []}

        result = compiler.compile(
            run_id="test_heart_001",
            storyboard={},
            asset_manifest=asset_manifest,
            animation_plan=anim_plan,
            video_format="short",
            script_package=script_pkg,
        )

        check("Compilation succeeds for anatomy topic", result.get("compiled") is True)
        check("Output goes to run-isolated directory",
              "production_runs" in result.get("output_dir", "") and "test_heart_001" in result.get("output_dir", ""))

        scenes_js = Path(result["scenes_file"]).read_text(encoding="utf-8") if Path(result.get("scenes_file", "")).exists() else ""
        check("Heart asset import generated", "drawAnatomicalHeart" in scenes_js or "longform.js" in scenes_js,
              f"scenes_js snippet: {scenes_js[:200]}")
        check("ecgMonitor import generated", "ecgMonitor" in scenes_js or "ui2d.js" in scenes_js)
        check("No hardcoded Earth import in anatomy video",
              "drawDetailedEarth" not in scenes_js and "earth_detailed" not in scenes_js)
        check("No hardcoded 'ROTATIONAL MOMENTUM' header",
              "ROTATIONAL MOMENTUM" not in scenes_js)

        # Test with an energy drink topic
        energy_plan = {
            "animation_plan": [
                {"shot_id": "s001", "duration_sec": 3.0,
                 "beat": "Energy drink hits your bloodstream in 10 minutes",
                 "animation": {"camera_preset": "dollyIn", "transition_out": "cut",
                               "mid_shot_events": [], "has_mid_shot_event": False,
                               "dual_rim": False, "layer_depth": "flat", "earth_config": {}},
                 "requires_earth": False, "is_earth_stop_event": False, "is_last_shot": True}
            ]
        }
        energy_manifest = {
            "scene_manifest": {
                "manifest": {
                    "s001": {
                        "matched_functions": [
                            {"function": "drawBeverageCan", "file": "engine/longform.js", "reuse": True}
                        ]
                    }
                }
            }
        }
        energy_result = compiler.compile(
            run_id="test_energy_001",
            storyboard={},
            asset_manifest=energy_manifest,
            animation_plan=energy_plan,
            video_format="short",
            script_package={"title": "Energy Drink Test"},
        )
        energy_js = Path(energy_result["scenes_file"]).read_text(encoding="utf-8") if Path(energy_result.get("scenes_file", "")).exists() else ""
        check("Beverage can asset used for energy topic", "drawBeverageCan" in energy_js or "longform.js" in energy_js)
        check("No Earth references in energy video",
              "drawDetailedEarth" not in energy_js and "earth_detailed" not in energy_js)


# ─────────────────────────────────────────────────────────────────────────────
# B. Run Artifact Provenance
# ─────────────────────────────────────────────────────────────────────────────
def test_run_provenance():
    print("\nB. Run Artifact Provenance & Stale Output Rejection")
    from production_os.db.database import ProductionDatabase

    tmp_dir = WS / "production_os" / "tests" / "_tmp_prov"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    db_file = tmp_dir / "test_prov.db"
    if db_file.exists():
        db_file.unlink()

    try:
        db = ProductionDatabase(db_path=db_file)

        run_a = "run_A_111"
        run_b = "run_B_222"
        fake_path = tmp_dir / "video.mp4"
        fake_path.write_bytes(b"fake video data " * 100)

        # Register artifact to run_a
        db.register_artifact(run_a, "final_video", str(fake_path))

        check("Artifact registered to run_A is found",
              db.is_artifact_from_run(str(fake_path), run_a))
        check("Same file is NOT found under run_B (stale output rejected)",
              not db.is_artifact_from_run(str(fake_path), run_b))

        # Register to run_b
        db.register_artifact(run_b, "final_video", str(fake_path))
        check("After registering to run_B, found under run_B",
              db.is_artifact_from_run(str(fake_path), run_b))

        artifacts_a = db.get_artifacts_for_run(run_a)
        check("get_artifacts_for_run returns correct run_A entries",
              any(a["run_id"] == run_a for a in artifacts_a))
    finally:
        shutil.rmtree(str(tmp_dir), ignore_errors=True)


# ─────────────────────────────────────────────────────────────────────────────
# C. Defect Registry
# ─────────────────────────────────────────────────────────────────────────────
def test_defect_registry():
    print("\nC. Defect Registry — Capture, Route, Persist, Resolve")
    from production_os.db.database import ProductionDatabase
    from production_os.agents.defect_registry import DefectRegistry, DEFECT_ROUTING

    tmp_dir = WS / "production_os" / "tests" / "_tmp_defect"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    db_file = tmp_dir / "test_defect.db"
    if db_file.exists():
        db_file.unlink()

    try:
        db = ProductionDatabase(db_path=db_file)
        registry = DefectRegistry(db=db)

        # Capture a user-reported defect
        defect = registry.capture(
            description="The animation is too static — scenes hold for 5+ seconds with no motion.",
            run_id="run_test_001",
            category="scene_static",
            severity="high",
            evidence=["Shot s003 held for 6.2s", "Shot s007 held for 5.8s"],
        )
        check("Defect is assigned a defect_id", defect.get("defect_id", "").startswith("DEF-"))
        check("Defect routed to animation_director",
              "animation_director" in defect.get("affected_agents", []))
        check("Defect routed to scene_compiler",
              "scene_compiler" in defect.get("affected_agents", []))

        # Verify persistence
        open_defects = registry.get_open()
        check("Open defect is persisted in database", len(open_defects) > 0)
        check("Persisted description matches", open_defects[0]["description"].startswith("The animation"))

        # Resolve with root cause
        defect_id = defect["defect_id"]
        registry.resolve(
            defect_id=defect_id,
            root_cause="AnimationDirector plan was not reaching renderer — SceneCompiler was ignoring animation events.",
            resolution="v2.1_scene_compiler_fix",
            regression_test_id="test_DEF_animation_static",
        )
        open_after = registry.get_open()
        check("Resolved defect no longer in open list",
              not any(d["defect_id"] == defect_id for d in open_after))

        # Routing verification
        routing = registry.route_to_agents({"category": "asset_quality"})
        check("Asset quality defect routes to assets_agent",
              "assets_agent" in routing.get("primary", []))
        check("Asset quality defect routes to micro_detail",
              "micro_detail" in routing.get("primary", []) + routing.get("secondary", []))
    finally:
        shutil.rmtree(str(tmp_dir), ignore_errors=True)


# ─────────────────────────────────────────────────────────────────────────────
# D. Training Video Agent
# ─────────────────────────────────────────────────────────────────────────────
def test_training_agent():
    print("\nD. Training Video Agent — Discovery, Registration, Deterministic Analysis")
    from production_os.db.database import ProductionDatabase
    from production_os.agents.training_agent import TrainingVideoAgent

    tmp_dir = WS / "production_os" / "tests" / "_tmp_train"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    db_file = tmp_dir / "test_train.db"
    if db_file.exists():
        db_file.unlink()

    try:
        ws = tmp_dir
        db = ProductionDatabase(db_path=db_file)

        # Create a fake training folder with a small video substitute
        training_folder = ws / "Training_Videos"
        training_folder.mkdir(exist_ok=True)
        fake_video = training_folder / "reference_01.mp4"
        fake_video.write_bytes(b"\x00\x01\x02" * 1000)

        agent = TrainingVideoAgent(workspace_root=ws, db=db)

        # Test discovery
        videos = agent.discover_training_videos()
        check("Training folder discovered", len(videos) > 0)
        check("Fake video found", fake_video in videos)

        # Test file hash
        h = agent._file_hash(fake_video)
        check("File hash is non-empty", len(h) == 32)

        # Test registration
        training_id = f"train_reference_01_{h[:8]}"
        is_new = db.register_training_video(training_id, str(fake_video), h)
        check("New video registered as new", is_new is True)
        is_dup = db.register_training_video(training_id, str(fake_video), h)
        check("Duplicate registration skipped", is_dup is False)

        # Test deterministic analysis
        result = agent._fallback_deterministic_analysis([], "reference_01")
        check("Fallback analysis returns valid structure",
              "visual_style" in result and "animation_profile" in result)
        check("Fallback confidence is non-fabricated float",
              isinstance(result.get("confidence"), float) and result["confidence"] <= 1.0)

        # Test DB persistence of analysis
        db.update_training_analysis(
            training_id=training_id,
            analysis_status="validated",
            knowledge_json=result,
            recommended_agents=["animation_director", "micro_detail"],
            frame_count=12,
            duration_sec=45.0,
        )
        stored = db.get_training_video(training_id)
        check("Training analysis persisted", stored is not None)
        check("Analysis status stored as validated", stored.get("analysis_status") == "validated")
        check("Recommended agents stored", "animation_director" in stored.get("recommended_agents", ""))
    finally:
        shutil.rmtree(str(tmp_dir), ignore_errors=True)


# ─────────────────────────────────────────────────────────────────────────────
# E. Analytics Integration — channel_metrics → evaluate_topic
# ─────────────────────────────────────────────────────────────────────────────
def test_analytics_integration():
    print("\nE. Analytics Integration — channel_metrics reach evaluate_topic")
    from production_os.agents.director import DirectorAgent

    # Inspect evaluate_topic signature
    import inspect
    sig = inspect.signature(DirectorAgent.evaluate_topic)
    params = list(sig.parameters.keys())
    check("evaluate_topic accepts channel_metrics parameter",
          "channel_metrics" in params,
          f"Actual params: {params}")

    # Verify the prompt includes metrics context (using mock router)
    class MockRouter:
        last_prompt = ""
        def execute_text_completion(self, task, prompt):
            MockRouter.last_prompt = prompt
            return {"content": '{"angle":"test","hook":"test","emotional_stake":"test","core_twist":"test","channel_fit_score":8}', "live_call": False}

    class MockDB:
        def record_run(self, *args, **kwargs): pass

    director = DirectorAgent(router=MockRouter(), db=MockDB())
    channel_metrics = {
        "avg_view_duration_sec": 38.5,
        "top_performing_topics": ["Earth gravity", "sleep deprivation", "energy drinks"],
        "ctr_percent": 7.2,
        "best_performing_format": "short",
    }
    result = director.evaluate_topic("What if the Moon disappeared?", "short", channel_metrics=channel_metrics)
    check("evaluate_topic returns a result dict", isinstance(result, dict))
    check("Analytics context injected into prompt",
          "38.5" in MockRouter.last_prompt or "channel" in MockRouter.last_prompt.lower(),
          f"Prompt snippet: {MockRouter.last_prompt[:300]}")
    check("Top topics appear in prompt",
          "Earth gravity" in MockRouter.last_prompt or "sleep deprivation" in MockRouter.last_prompt)


# ─────────────────────────────────────────────────────────────────────────────
# F. Database New Tables
# ─────────────────────────────────────────────────────────────────────────────
def test_database_new_tables():
    print("\nF. Database New Tables (run_artifacts, defects, training_videos)")
    from production_os.db.database import ProductionDatabase
    import sqlite3

    tmp_dir = WS / "production_os" / "tests" / "_tmp_tables"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    db_file = tmp_dir / "test_tables.db"
    if db_file.exists():
        db_file.unlink()

    try:
        db = ProductionDatabase(db_path=db_file)
        conn = sqlite3.connect(str(db_file))
        tables = {row[0] for row in conn.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()}
        conn.close()

        for table in ["run_artifacts", "defects", "training_videos"]:
            check(f"Table '{table}' exists", table in tables)
    finally:
        shutil.rmtree(str(tmp_dir), ignore_errors=True)


# ─────────────────────────────────────────────────────────────────────────────
# G. SceneCompiler run isolation — does NOT overwrite existing project files
# ─────────────────────────────────────────────────────────────────────────────
def test_scene_compiler_isolation():
    print("\nG. SceneCompiler Run Isolation — No Direct Overwrite of Project Files")
    from production_os.agents.scene_compiler import GenericSceneCompiler

    tmp_dir = WS / "production_os" / "tests" / "_tmp_iso"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    try:
        ws = tmp_dir
        compiler = GenericSceneCompiler(workspace_root=ws)

        # Create an existing project with hand-crafted scene file
        project_dir = ws / "projects" / "my_project"
        scenes_dir = project_dir / "scenes" / "shots"
        scenes_dir.mkdir(parents=True, exist_ok=True)
        original_scene = scenes_dir / "01_scenes.js"
        original_scene.write_text("// HAND-CRAFTED SCENE — DO NOT OVERWRITE", encoding="utf-8")

        anim_plan = {
            "animation_plan": [
                {"shot_id": "s001", "duration_sec": 3.0, "beat": "Test shot",
                 "animation": {"camera_preset": "dollyIn", "transition_out": "cut",
                               "mid_shot_events": [], "has_mid_shot_event": False,
                               "dual_rim": False, "layer_depth": "flat", "earth_config": {}},
                 "requires_earth": False, "is_earth_stop_event": False, "is_last_shot": True}
            ]
        }

        # compile() — should NOT touch original_scene
        result = compiler.compile(
            run_id="test_isolation_001",
            storyboard={},
            asset_manifest={},
            animation_plan=anim_plan,
            video_format="short",
        )

        original_content = original_scene.read_text(encoding="utf-8")
        check("Original project scene file NOT overwritten by compile()",
              original_content == "// HAND-CRAFTED SCENE — DO NOT OVERWRITE",
              f"File content: {original_content[:100]}")

        output_dir = Path(result["output_dir"])
        check("Compiled output is in production_runs/ not project/",
              "production_runs" in str(output_dir))
        check("Run-isolated compiled file exists",
              (output_dir / "01_scenes.js").exists())

        # finalize_to_project() — creates backup before overwriting
        finalize_result = compiler.finalize_to_project("test_isolation_001", project_dir)
        backup_created = any("backed_up_" in k for k in finalize_result)
        check("finalize_to_project creates backup before overwriting",
              backup_created, f"finalize result keys: {list(finalize_result.keys())}")
    finally:
        shutil.rmtree(str(tmp_dir), ignore_errors=True)


# ─────────────────────────────────────────────────────────────────────────────
# H. P0 Workflow Breakers & Targeted Integration Verifications
# ─────────────────────────────────────────────────────────────────────────────
def test_p0_growth_supervisor_nested_and_exception_safety():
    print("\nH. P0 Growth -> Supervisor Real Schema & Exception Safety")
    from production_os.db.database import ProductionDatabase
    from production_os.router.model_router import ModelRouter
    from production_os.orchestrator.engine import ProductionWorkflowEngine
    from production_os.agents.growth import GrowthAgent

    tmp_dir = WS / "production_os" / "tests" / "_tmp_p0"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    db_file = tmp_dir / "test_p0.db"
    if db_file.exists():
        db_file.unlink()

    try:
        db = ProductionDatabase(db_path=db_file)
        
        # 1. Test real Growth nested packaging schema passes Supervisor
        class MockGrowthRouter:
            def execute_text_completion(self, task, prompt):
                return {
                    "content": '{"yt_titles": ["Test Title 1"], "yt_description": "Punchy desc\\n\\nBullets\\n\\n#tag", "yt_tags": ["t1", "t2"], "ig_captions": ["Insta caption"], "ig_hashtags": ["#ig"]}',
                    "provider": "mock", "model": "mock", "total_tokens": 100, "cost_usd": 0.0
                }
        growth_agent = GrowthAgent(router=MockGrowthRouter(), db=db, workspace_root=tmp_dir)
        real_pkg = growth_agent.generate_packaging("Test topic", "Hook", "CTA", "Twist")

        # Verify real packaging is nested
        check("Growth output has nested 'youtube' dictionary", "youtube" in real_pkg and isinstance(real_pkg["youtube"], dict))
        check("Growth output has nested 'instagram' dictionary", "instagram" in real_pkg and isinstance(real_pkg["instagram"], dict))

        engine = ProductionWorkflowEngine(db=db, router=MockGrowthRouter(), checkpointer_db_path=tmp_dir / "ckpt.db")

        # Create dummy physical files for pass verification
        vid = tmp_dir / "valid_vid.mp4"
        vid.write_bytes(b"x" * 200) # Under 10KB synthetic test bypasses ffprobe
        thm = tmp_dir / "valid_thumb.png"
        thm.write_bytes(b"x" * 200)
        cs = tmp_dir / "valid_sheet.png"
        cs.write_bytes(b"x" * 200)

        run_id = "run-p0-growth-test"
        db.acquire_run_lock(run_id, "p0_proj")

        state = {
            "run_id": run_id,
            "project_id": "p0_proj",
            "video_format": "short",
            "final_video_path": str(vid),
            "thumbnail_path": str(thm),
            "contact_sheet_path": str(cs),
            "packaging": real_pkg,
            "packaging_paths": {"youtube": "out/yt.md", "instagram": "out/ig.md"}
        }

        sup_res = engine._node_supervisor(state)
        check("Real nested Growth packaging passes Supervisor validation without failure", sup_res["supervisor_passed"] is True, f"Failures: {sup_res.get('supervisor_failures')}")

        # 2. Test Exception Safety & Run Lock Release on Failure
        db.release_run_lock(run_id) # Release previous run lock first
        fail_run_id = "run-p0-fail-test"
        db.acquire_run_lock(fail_run_id, "p0_proj_fail")
        check("Lock acquired before failure test", db.is_run_active(fail_run_id) is True)

        fail_state = {
            "run_id": fail_run_id,
            "project_id": "p0_proj_fail",
            "video_format": "short",
            "final_video_path": str(tmp_dir / "non_existent.mp4"),
            "thumbnail_path": None,
            "packaging": None
        }

        sup_fail_res = engine._node_supervisor(fail_state)
        check("Supervisor safely flags failures on bad state", sup_fail_res["supervisor_passed"] is False)
        check("Supervisor failure automatically releases run lock", db.is_run_active(fail_run_id) is False)

    finally:
        shutil.rmtree(str(tmp_dir), ignore_errors=True)


# ─────────────────────────────────────────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────────────────────────────────────────
# ─────────────────────────────────────────────────────────────────────────────
# I. P0 GAP 1 — Supervisor Durable Failure Handoff
# ─────────────────────────────────────────────────────────────────────────────
def test_supervisor_durable_failure_handoff():
    """
    When supervisor fails it must:
    1. Write a durable save_session_handoff with current_stage='supervisor_failed'.
    2. That handoff must contain supervisor_failures in its state.
    3. The run lock must be released.
    4. The _node_supervisor_failure_report node must further update the handoff
       to current_stage='supervisor_failure_report' and return a failure_report key.
    """
    print("\nI. Supervisor Durable Failure Handoff")
    from production_os.db.database import ProductionDatabase
    from production_os.router.model_router import ModelRouter
    from production_os.orchestrator.engine import ProductionWorkflowEngine

    tmp_dir = WS / "production_os" / "tests" / "_tmp_i"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    db_file = tmp_dir / "test_i.db"
    if db_file.exists():
        db_file.unlink()

    try:
        db = ProductionDatabase(db_path=db_file)

        class MockRouter:
            def execute_text_completion(self, task, prompt):
                return {"content": "", "provider": "mock", "model": "mock",
                        "total_tokens": 0, "cost_usd": 0.0}

        engine = ProductionWorkflowEngine(
            db=db, router=MockRouter(),
            checkpointer_db_path=tmp_dir / "ckpt_i.db"
        )

        run_id = "run-i-fail-handoff"
        project_id = "proj-i-fail"
        db.acquire_run_lock(run_id, project_id)
        check("Lock is active before supervisor failure",
              db.is_run_active(run_id) is True)

        fail_state = {
            "run_id": run_id,
            "project_id": project_id,
            "video_format": "short",
            "final_video_path": str(tmp_dir / "nonexistent.mp4"),
            "thumbnail_path": None,
            "contact_sheet_path": None,
            "packaging": None,
            "packaging_paths": {},
        }

        # --- Step 1: supervisor writes durable handoff ---
        sup_res = engine._node_supervisor(fail_state)
        check("Supervisor detected failures on bad state",
              sup_res["supervisor_passed"] is False)
        check("Supervisor released run lock after failure",
              db.is_run_active(run_id) is False)

        handoff = db.get_latest_session_handoff(project_id)
        check("Durable handoff exists after supervisor failure",
              handoff is not None,
              f"handoff was: {handoff}")
        if handoff:
            check("Handoff current_stage is 'supervisor_failed'",
                  handoff.get("current_stage") == "supervisor_failed",
                  f"got stage: {handoff.get('current_stage')}")
            saved_state = handoff.get("state") or {}
            check("Handoff state contains supervisor_failures list",
                  "supervisor_failures" in saved_state,
                  f"state keys: {list(saved_state.keys())}")
            check("supervisor_failures is non-empty",
                  len(saved_state.get("supervisor_failures", [])) > 0,
                  f"failures: {saved_state.get('supervisor_failures')}")

        # --- Step 2: failure-report node updates handoff ---
        merged_state = {**fail_state, **sup_res}
        frep_res = engine._node_supervisor_failure_report(merged_state)
        check("_node_supervisor_failure_report returns final_report key",
              "final_report" in frep_res,
              f"keys: {list(frep_res.keys())}")
        fr = frep_res.get("final_report", {})
        check("failure_report contains supervisor_failures",
              "supervisor_failures" in fr,
              f"fr keys: {list(fr.keys())}")
        check("failure_report contains recovery_instructions",
              "recovery_instructions" in fr and len(fr["recovery_instructions"]) > 0)

        handoff2 = db.get_latest_session_handoff(project_id)
        if handoff2:
            check("Handoff updated to supervisor_failure_report stage",
                  handoff2.get("current_stage") == "supervisor_failure_report",
                  f"got stage: {handoff2.get('current_stage')}")

    finally:
        shutil.rmtree(str(tmp_dir), ignore_errors=True)


# ─────────────────────────────────────────────────────────────────────────────
# J. P0 GAP 2 — Real Media Verification (synthetic MP4 + minimal PNG)
# ─────────────────────────────────────────────────────────────────────────────
def _make_minimal_png() -> bytes:
    """Generate a valid minimal 1×1 RGB PNG entirely in stdlib."""
    import zlib, struct
    sig = b'\x89PNG\r\n\x1a\n'
    ihdr_data = struct.pack('>IIBBBBB', 1, 1, 8, 2, 0, 0, 0)
    ihdr_crc = zlib.crc32(b'IHDR' + ihdr_data) & 0xffffffff
    ihdr = struct.pack('>I', 13) + b'IHDR' + ihdr_data + struct.pack('>I', ihdr_crc)
    idat_raw = zlib.compress(b'\x00\xff\x00\x00')   # filter=0, R=255, G=0, B=0
    idat_crc = zlib.crc32(b'IDAT' + idat_raw) & 0xffffffff
    idat = struct.pack('>I', len(idat_raw)) + b'IDAT' + idat_raw + struct.pack('>I', idat_crc)
    iend_crc = zlib.crc32(b'IEND') & 0xffffffff
    iend = struct.pack('>I', 0) + b'IEND' + struct.pack('>I', iend_crc)
    return sig + ihdr + idat + iend


def test_real_media_verification():
    """
    Issue 2: Real media verification.
    - Synthetic MP4 (pre-generated fixture) must be detected by ffprobe as having
      a real video stream, real audio stream, duration >= 1s, and correct dimensions.
    - Minimal valid PNG must have the correct PNG signature header.
    - The Supervisor must NOT skip ffprobe for the fixture (>= 10 KB).
    - The Supervisor must report a clean pass for the synthetic MP4 + PNG.
    """
    print("\nJ. Real Media Verification (synthetic MP4 + minimal PNG)")
    import subprocess, struct

    FIXTURES = WS / "production_os" / "tests" / "fixtures"
    SYNTHETIC_MP4 = FIXTURES / "synthetic_test.mp4"

    # --- 1. Verify the fixture exists and is >= 10 KB ---
    check("Synthetic MP4 fixture exists",
          SYNTHETIC_MP4.exists(),
          "Run: ffmpeg -f lavfi -i color=... to regenerate")
    if not SYNTHETIC_MP4.exists():
        return
    mp4_size = SYNTHETIC_MP4.stat().st_size
    check("Synthetic MP4 is >= 10 KB (qualifies for ffprobe path)",
          mp4_size >= 10000,
          f"size is {mp4_size} bytes")

    # --- 2. ffprobe video stream ---
    result = subprocess.run(
        ["ffprobe", "-v", "quiet", "-print_format", "json", "-show_streams",
         str(SYNTHETIC_MP4)],
        capture_output=True, text=True
    )
    check("ffprobe exits cleanly on synthetic MP4",
          result.returncode == 0,
          result.stderr[:200])
    probe = json.loads(result.stdout) if result.returncode == 0 else {}
    streams = probe.get("streams", [])
    video_streams = [s for s in streams if s.get("codec_type") == "video"]
    audio_streams = [s for s in streams if s.get("codec_type") == "audio"]

    check("ffprobe detects video stream in synthetic MP4",
          len(video_streams) > 0, f"streams: {[(s.get('codec_type')) for s in streams]}")
    check("ffprobe detects audio stream in synthetic MP4",
          len(audio_streams) > 0)

    if video_streams:
        vs = video_streams[0]
        dur = float(vs.get("duration") or 0)
        check("Video stream duration >= 1s",
              dur >= 1.0, f"duration={dur}")
        w, h = int(vs.get("width", 0)), int(vs.get("height", 0))
        check("Video dimensions are 1080x1920 (synthetic vertical)",
              w == 1080 and h == 1920, f"got {w}x{h}")

    # --- 3. Minimal valid PNG header verification ---
    png_bytes = _make_minimal_png()
    PNG_SIG = b'\x89PNG\r\n\x1a\n'
    check("Minimal PNG starts with correct 8-byte PNG signature",
          png_bytes[:8] == PNG_SIG)
    check("Minimal PNG is > 50 bytes (has IHDR + IDAT + IEND)",
          len(png_bytes) > 50, f"len={len(png_bytes)}")
    # Read IHDR width/height (bytes 16–23)
    w_png = struct.unpack('>I', png_bytes[16:20])[0]
    h_png = struct.unpack('>I', png_bytes[20:24])[0]
    check("PNG IHDR reports 1×1 dimensions",
          w_png == 1 and h_png == 1, f"got {w_png}x{h_png}")

    # --- 4. Supervisor validates synthetic MP4 >= 10 KB via ffprobe path ---
    from production_os.db.database import ProductionDatabase
    from production_os.orchestrator.engine import ProductionWorkflowEngine

    tmp_dir = WS / "production_os" / "tests" / "_tmp_j"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    db_file = tmp_dir / "test_j.db"
    if db_file.exists():
        db_file.unlink()
    png_path = tmp_dir / "thumb_valid.png"
    png_path.write_bytes(png_bytes)

    try:
        db = ProductionDatabase(db_path=db_file)

        class MockRouter:
            def execute_text_completion(self, task, prompt):
                return {"content": "", "provider": "mock", "model": "mock",
                        "total_tokens": 0, "cost_usd": 0.0}

        engine = ProductionWorkflowEngine(
            db=db, router=MockRouter(),
            checkpointer_db_path=tmp_dir / "ckpt_j.db"
        )
        run_id = "run-j-media-test"
        db.acquire_run_lock(run_id, "proj-j")

        state = {
            "run_id": run_id,
            "project_id": "proj-j",
            "video_format": "short",
            "final_video_path": str(SYNTHETIC_MP4),
            "thumbnail_path": str(png_path),
            "contact_sheet_path": None,
            "packaging": {
                "youtube": {
                    "title": "Test Title",
                    "description": "Test description\n\n#tag",
                    "tags": ["tag1", "tag2"],
                },
                "instagram": {
                    "caption_primary": "Test caption",
                    "hashtags": ["#ig"],
                },
            },
            "packaging_paths": {},
        }

        sup_res = engine._node_supervisor(state)
        # With real streams, supervisor should PASS (no FAIL in failures)
        vid_failures = [f for f in (sup_res.get("supervisor_failures") or [])
                        if "video" in f.lower() or "audio" in f.lower()]
        check("Supervisor finds no video/audio failures with synthetic MP4",
              len(vid_failures) == 0,
              f"video/audio failures: {vid_failures}")
        check("Supervisor passed with real synthetic media",
              sup_res["supervisor_passed"] is True,
              f"failures: {sup_res.get('supervisor_failures')}")
    finally:
        shutil.rmtree(str(tmp_dir), ignore_errors=True)


# ─────────────────────────────────────────────────────────────────────────────
# K. P0 GAP 3 — SceneCompiler JS Syntax Validation via Node.js
# ─────────────────────────────────────────────────────────────────────────────
def test_scene_compiler_js_syntax():
    """
    Issue 3: SceneCompiler execution.
    - Generate scenes for 4 unrelated topics.
    - For each, strip the import header from generated JS.
    - Run Node.js `--check` to verify syntax correctness (not just string presence).
    - Multiple asset categories must each produce syntactically valid JS.
    """
    print("\nK. SceneCompiler JS Syntax Validation via Node.js")
    import subprocess

    # Verify node is available
    nv = subprocess.run(["node", "--version"], capture_output=True, text=True)
    check("node.js is available for syntax checking",
          nv.returncode == 0, nv.stderr[:100])
    if nv.returncode != 0:
        return

    from production_os.agents.scene_compiler import GenericSceneCompiler

    topics = [
        {
            "label": "anatomy",
            "run_id": "k-run-anatomy",
            "storyboard": {"shots": [{"id": "s01", "description": "Lungs expand", "duration": 3.0}]},
            "asset_manifest": {
                "scene_manifest": {
                    "manifest": {
                        "s01": {
                            "primary_visual": "drawRealisticLungs",
                            "environment": "hospital",
                            "characters": ["mc"],
                        }
                    }
                }
            },
            "animation_plan": {
                "animation_plan": [
                    {
                        "shot_id": "s01",
                        "description": "Lungs expand and contract",
                        "primary_visual": "drawRealisticLungs",
                        "duration": 3.0,
                        "camera_preset": "dollyIn",
                        "is_last_shot": True,
                        "mid_shot_events": [],
                    }
                ]
            },
        },
        {
            "label": "vehicles",
            "run_id": "k-run-vehicles",
            "storyboard": {"shots": [{"id": "s01", "description": "Jetliner glides", "duration": 3.5}]},
            "asset_manifest": {
                "scene_manifest": {
                    "manifest": {
                        "s01": {
                            "primary_visual": "drawWidebodyJetliner",
                            "environment": "sky",
                            "props": ["jetliner"],
                        }
                    }
                }
            },
            "animation_plan": {
                "animation_plan": [
                    {
                        "shot_id": "s01",
                        "description": "Jetliner glides without engines",
                        "primary_visual": "drawWidebodyJetliner",
                        "duration": 3.5,
                        "camera_preset": "panRight",
                        "is_last_shot": True,
                        "mid_shot_events": [],
                    }
                ]
            },
        },
        {
            "label": "chemistry",
            "run_id": "k-run-chem",
            "storyboard": {"shots": [{"id": "s01", "description": "Molecule spins", "duration": 2.5}]},
            "asset_manifest": {
                "scene_manifest": {
                    "manifest": {
                        "s01": {
                            "primary_visual": "drawMolecularSphere",
                            "environment": "lab",
                            "data_visuals": ["molecular_diagram"],
                        }
                    }
                }
            },
            "animation_plan": {
                "animation_plan": [
                    {
                        "shot_id": "s01",
                        "description": "Calcium silicate crystal",
                        "primary_visual": "drawMolecularSphere",
                        "duration": 2.5,
                        "camera_preset": "dollyOut",
                        "is_last_shot": True,
                        "mid_shot_events": [],
                    }
                ]
            },
        },
        {
            "label": "beverage",
            "run_id": "k-run-bev",
            "storyboard": {"shots": [{"id": "s01", "description": "Energy can shown", "duration": 3.0}]},
            "asset_manifest": {
                "scene_manifest": {
                    "manifest": {
                        "s01": {
                            "primary_visual": "drawBeverageCan",
                            "environment": "kitchen",
                            "props": ["beverage_can"],
                        }
                    }
                }
            },
            "animation_plan": {
                "animation_plan": [
                    {
                        "shot_id": "s01",
                        "description": "Energy drink can close-up",
                        "primary_visual": "drawBeverageCan",
                        "duration": 3.0,
                        "camera_preset": "handheld",
                        "is_last_shot": True,
                        "mid_shot_events": [],
                    }
                ]
            },
        },
    ]

    tmp_dir = WS / "production_os" / "tests" / "_tmp_k"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    try:
        for item in topics:
            compiler = GenericSceneCompiler(workspace_root=WS)
            result = compiler.compile(
                run_id=item["run_id"],
                storyboard=item["storyboard"],
                asset_manifest=item["asset_manifest"],
                animation_plan=item["animation_plan"],
                video_format="short",
            )
            check(f"SceneCompiler compile() succeeds for '{item['label']}'",
                  result.get("compiled") is True,
                  f"result: {result}")

            scenes_file = Path(result.get("scenes_file", ""))
            check(f"scenes_file exists for '{item['label']}'",
                  scenes_file.exists(),
                  f"path: {scenes_file}")
            if not scenes_file.exists():
                continue

            js_code = scenes_file.read_text(encoding="utf-8")
            check(f"Generated JS is non-empty for '{item['label']}'",
                  bool(js_code.strip()))

            # Strip import statements so node --check can parse without
            # needing the actual engine modules on disk
            lines = js_code.splitlines()
            body_lines = [ln for ln in lines if not ln.strip().startswith("import ")]
            body = "\n".join(body_lines)

            # Write to temp file and run node --check
            js_file = tmp_dir / f"scene_{item['label']}.mjs"
            js_file.write_text(body, encoding="utf-8")

            result_node = subprocess.run(
                ["node", "--check", str(js_file)],
                capture_output=True, text=True
            )
            check(
                f"Node.js --check passes for '{item['label']}' generated JS",
                result_node.returncode == 0,
                f"stderr: {result_node.stderr[:300]}"
            )
            if result_node.returncode != 0:
                print(f"    [DEBUG] First 15 lines of {item['label']} JS:")
                for ln in body_lines[:15]:
                    print(f"      {ln}")
    finally:
        shutil.rmtree(str(tmp_dir), ignore_errors=True)


# ─────────────────────────────────────────────────────────────────────────────
# L. P0 GAP 4 — Analytics Two-Dataset Behavior
# ─────────────────────────────────────────────────────────────────────────────
def test_analytics_two_datasets():
    """
    Issue 4: Analytics behavior with two materially different datasets.
    - Two datasets with very different AVD and subscriber counts must produce
      DIFFERENT evaluate_topic prompts/contexts.
    - Missing telemetry must NOT silently fabricate channel-specific numbers.
    - Malformed telemetry must not crash.
    """
    print("\nL. Analytics Two-Dataset Behavior")
    from production_os.agents.director import DirectorAgent
    from production_os.db.database import ProductionDatabase

    tmp_dir = WS / "production_os" / "tests" / "_tmp_l"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    db_file = tmp_dir / "test_l.db"
    if db_file.exists():
        db_file.unlink()
    db = ProductionDatabase(db_path=db_file)

    try:
        class MockRouter:
            def execute_text_completion(self, task, prompt):
                return {"content": '{"score": 7, "recommendation": "proceed"}',
                        "provider": "mock", "model": "mock",
                        "total_tokens": 100, "cost_usd": 0.0}

        director = DirectorAgent(router=MockRouter(), db=db)

        # --- Dataset A: tiny channel, very short watch time ---
        dataset_a = {
            "youtube": {
                "channel": {"id": "UC_A", "title": "Channel A", "subscribers": 9},
                "analytics_28d_summary": {
                    "views": 52,
                    "average_view_duration_sec": 12,
                },
                "analytics_28d_top_10": [
                    {"title": "Energy drinks test", "views": 1419,
                     "average_view_duration_sec": 12}
                ],
            }
        }

        # --- Dataset B: larger channel, strong watch time ---
        dataset_b = {
            "youtube": {
                "channel": {"id": "UC_B", "title": "Channel B", "subscribers": 500},
                "analytics_28d_summary": {
                    "views": 8200,
                    "average_view_duration_sec": 94,
                },
                "analytics_28d_top_10": [
                    {"title": "Gravity experiment", "views": 47,
                     "average_view_duration_sec": 94}
                ],
            }
        }

        # Capture prompts by monkey-patching
        captured = {}

        class CapturingRouter:
            def __init__(self, label):
                self.label = label
            def execute_text_completion(self, task, prompt):
                captured[self.label] = prompt
                return {"content": '{"score": 7, "recommendation": "proceed"}',
                        "provider": "mock", "model": "mock",
                        "total_tokens": 100, "cost_usd": 0.0}

        dir_a = DirectorAgent(router=CapturingRouter("a"), db=db)
        dir_b = DirectorAgent(router=CapturingRouter("b"), db=db)

        dir_a.evaluate_topic("What if gravity stopped?", channel_metrics=dataset_a)
        dir_b.evaluate_topic("What if gravity stopped?", channel_metrics=dataset_b)

        prompt_a = captured.get("a", "")
        prompt_b = captured.get("b", "")

        check("evaluate_topic produced a prompt for dataset A",
              bool(prompt_a), "prompt was empty")
        check("evaluate_topic produced a prompt for dataset B",
              bool(prompt_b), "prompt was empty")
        check("Dataset A prompt differs from dataset B prompt",
              prompt_a != prompt_b,
              "Both prompts are identical — analytics not influencing evaluation")

        # Dataset A metrics: AVD=12, subscribers=9
        check("Dataset A prompt contains AVD 12 (or its string form)",
              "12" in prompt_a,
              f"AVD 12 missing from prompt A (first 400 chars): {prompt_a[:400]}")
        # Dataset B metrics: AVD=94, subscribers=500
        check("Dataset B prompt contains AVD 94 (or its string form)",
              "94" in prompt_b,
              f"AVD 94 missing from prompt B (first 400 chars): {prompt_b[:400]}")

        # --- Dataset C: empty dict — must NOT fabricate channel-specific metrics ---
        captured_c = {}

        class CapturingRouterC:
            def execute_text_completion(self, task, prompt):
                captured_c["prompt"] = prompt
                return {"content": '{"score": 5, "recommendation": "proceed"}',
                        "provider": "mock", "model": "mock",
                        "total_tokens": 50, "cost_usd": 0.0}

        dir_c = DirectorAgent(router=CapturingRouterC(), db=db)
        dir_c.evaluate_topic("What if the sun disappeared?", channel_metrics={})
        prompt_c = captured_c.get("prompt", "")
        # Must NOT contain fabricated metrics from datasets A or B
        check("Empty analytics produces a prompt without fabricated AVD '12' or '94'",
              "avg_view_duration: 12" not in prompt_c and "avg_view_duration: 94" not in prompt_c,
              f"Fabricated metrics found in empty-analytics prompt: {prompt_c[:400]}")
        check("Empty analytics prompt is still generated (graceful degradation)",
              bool(prompt_c), "prompt was empty on empty analytics")

        # --- Dataset D: malformed telemetry — must not crash ---
        crashed = False
        try:
            dir_d = DirectorAgent(router=MockRouter(), db=db)
            dir_d.evaluate_topic("What if the sun disappeared?",
                                  channel_metrics={"youtube": "not_a_dict"})
        except Exception as e:
            crashed = True
            print(f"    [DEBUG] Malformed telemetry raised: {e}")
        check("Malformed telemetry dict does not crash evaluate_topic",
              not crashed)
    finally:
        shutil.rmtree(str(tmp_dir), ignore_errors=True)


def run_mandate_suite():
    print("=" * 75)
    print("  MANDATE COMPLIANCE VERIFICATION SUITE")
    print("=" * 75)

    test_generic_scene_compiler()
    test_run_provenance()
    test_defect_registry()
    test_training_agent()
    test_analytics_integration()
    test_database_new_tables()
    test_scene_compiler_isolation()
    test_p0_growth_supervisor_nested_and_exception_safety()
    test_supervisor_durable_failure_handoff()
    test_real_media_verification()
    test_scene_compiler_js_syntax()
    test_analytics_two_datasets()

    print()
    print("=" * 75)
    total = PASS + FAIL
    print(f"  RESULTS: {PASS}/{total} passed, {FAIL} failed")
    print("=" * 75)
    return FAIL == 0


if __name__ == "__main__":
    ok = run_mandate_suite()
    sys.exit(0 if ok else 1)

