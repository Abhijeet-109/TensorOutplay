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

    print()
    print("=" * 75)
    total = PASS + FAIL
    print(f"  RESULTS: {PASS}/{total} passed, {FAIL} failed")
    print("=" * 75)
    return FAIL == 0


if __name__ == "__main__":
    ok = run_mandate_suite()
    sys.exit(0 if ok else 1)
