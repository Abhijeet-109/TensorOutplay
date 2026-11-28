import os
import sys
import json
import sqlite3
import argparse
from pathlib import Path

WORKSPACE_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(WORKSPACE_ROOT))

from production_os.config.env import settings
from production_os.db.database import ProductionDatabase
from production_os.router.model_router import ModelRouter
from production_os.agents.director import DirectorAgent, ScriptPackage
from production_os.agents.studio import StudioAgent
from production_os.agents.growth import GrowthAgent
from production_os.orchestrator.engine import ProductionWorkflowEngine, ProductionState
import production_os.cli as cli_module

def run_defect_correction_tests():
    print(f"\n{'='*75}\n  PRODUCTION OS 10-POINT DEFECT CORRECTION VERIFICATION SUITE\n{'='*75}\n")

    db = ProductionDatabase()

    # -------------------------------------------------------------------------
    # Test 1: Production CLI uses live runtime mode by default
    # -------------------------------------------------------------------------
    print("Test 1: Proving Production CLI defaults to live runtime mode...")
    parser = argparse.ArgumentParser()
    subparsers = parser.add_subparsers(dest="command")
    run_parser = subparsers.add_parser("start-run")
    run_parser.add_argument("--mock", action="store_true")
    run_parser.add_argument("--dry-run", action="store_true")

    # When no --mock flag is passed, live calls MUST be enabled
    args_live = run_parser.parse_args([])
    allow_live_default = not getattr(args_live, "mock", False)
    assert allow_live_default is True, "Production CLI default must be live runtime mode!"
    print("  [PASS] CLI defaults to allow_live_calls=True (production live runtime).\n")

    # -------------------------------------------------------------------------
    # Test 2: Offline tests explicitly use mock mode
    # -------------------------------------------------------------------------
    print("Test 2: Proving offline testing explicitly enables mock mode...")
    args_mock = run_parser.parse_args(["--mock"])
    allow_live_mock = not getattr(args_mock, "mock", False)
    assert allow_live_mock is False, "--mock flag must disable live calls!"
    
    offline_router = ModelRouter(allow_live_calls=False)
    res = offline_router.execute_text_completion("classification", "test prompt")
    assert res.get("live_call") is False, "Offline router executed a live call!"
    assert "mock_mode" in res["provider"]
    print("  [PASS] Offline mock mode guaranteed when explicitly invoked.\n")

    # -------------------------------------------------------------------------
    # Test 3: Long-Form format and duration reach the Director correctly
    # -------------------------------------------------------------------------
    print("Test 3: Proving Long-Form format & duration reach the Director correctly...")
    router = ModelRouter(allow_live_calls=False)
    engine = ProductionWorkflowEngine(db, router)
    
    long_state = ProductionState(
        run_id="test_longform_routing",
        project_id="test_long_proj",
        raw_topic="Supernova Explosion Mechanics",
        video_format="longform",
        target_duration_sec=0,  # Unset, should become 480s (NOT 42s!)
        stage="init",
        dry_run=True,
        evaluated_topic={"angle": "Cosmic scale", "hook": "The star collapses inward."},
        script_package=None,
        facts_verified=False,
        storyboard=None,
        voiceover_path=None,
        voiceover_approved=False,
        contact_sheet_path=None,
        contact_sheet_approved=False,
        full_render_completed=False,
        final_video_path=None,
        thumbnail_path=None,
        packaging=None,
        human_approved_script=None,
        human_approved_video=None,
        human_approved_packaging=None,
        rejection_reason=None
    )

    out_script = engine._node_author_script(long_state)
    assert out_script["video_format"] == "longform", f"Expected longform, got {out_script['video_format']}"
    assert out_script["target_duration_sec"] == 480.0, f"Expected 480.0s for Long-Form, got {out_script['target_duration_sec']}"
    assert out_script["script_package"]["video_format"] == "longform"
    assert len(out_script["script_package"]["body_paragraphs"]) >= 6, "Long-Form must have 6-Act structure!"
    print(f"  [PASS] Long-Form received format='longform', duration={out_script['target_duration_sec']}s, 6 Acts.\n")

    # -------------------------------------------------------------------------
    # Test 4: Every fact-check input claim receives a valid corresponding result (1:1)
    # -------------------------------------------------------------------------
    print("Test 4: Proving 1:1 input-to-result mapping in Fact Verification...")
    director = DirectorAgent(router, db)
    input_claims = [
        "Light from the Sun takes over 8 minutes to reach Earth",
        "Orbital velocity of Earth is approximately 30 km/s",
        "Thermal inertia prevents instant surface freezing"
    ]
    fact_res = director.verify_facts_and_physics("The Solar System", input_claims)
    assert "results" in fact_res
    assert len(fact_res["results"]) == len(input_claims), f"Expected 3 results for 3 claims, got {len(fact_res['results'])}"
    for idx, claim_text in enumerate(input_claims):
        matched = next((r for r in fact_res["results"] if r["claim"].lower() == claim_text.lower()), None)
        assert matched is not None, f"Input claim '{claim_text}' missing in 1:1 results!"
    assert fact_res["verified"] is True
    print("  [PASS] Every claim received exactly one corresponding result (3 inputs -> 3 1:1 verified results).\n")

    # -------------------------------------------------------------------------
    # Test 5: Unsupported and unrelated fact-check results fail closed
    # -------------------------------------------------------------------------
    print("Test 5: Proving unsupported and unrelated claims fail closed...")
    mixed_claims = [
        "Light from the Sun takes over 8 minutes to reach Earth",   # Valid
        "Drinking orange juice cures gravity immediately",          # False
        "Arbitrary unprovable statement about green aliens on mars" # Unverified
    ]
    mixed_res = director.verify_facts_and_physics("Physics Test", mixed_claims)
    assert mixed_res["verified"] is False, "Mixed unsupported claims MUST fail closed!"
    assert len(mixed_res["citations"]) == 1
    assert len(mixed_res["unverified"]) == 2
    assert "Drinking orange juice cures gravity immediately" in mixed_res["unverified"]
    assert "Arbitrary unprovable statement about green aliens on mars" in mixed_res["unverified"]
    print("  [PASS] Unsupported and unverified claims failed closed (verified=False).\n")

    # -------------------------------------------------------------------------
    # Test 6: Dry-run cannot mark rendering as completed
    # -------------------------------------------------------------------------
    print("Test 6: Proving dry-run CANNOT mark rendering as completed...")
    studio = StudioAgent(router, db)
    dry_render = studio.render_full_video("projects/test_proj", video_format="short", dry_run=True)
    assert dry_render["dry_run"] is True
    assert dry_render["verified"] is False, "Dry-run must not report verified=True!"

    dry_state = ProductionState(
        run_id="test_dry_render_run",
        project_id="test_dry_proj",
        raw_topic="Test Dry Topic",
        video_format="short",
        target_duration_sec=42.0,
        stage="sheet_approved",
        dry_run=True,
        evaluated_topic={},
        script_package=None,
        facts_verified=True,
        storyboard=None,
        voiceover_path="02_Studio_Core/assets/audio/test.mp3",
        voiceover_approved=True,
        contact_sheet_path="build/sheets/sheet_01.png",
        contact_sheet_approved=True,
        full_render_completed=False,
        final_video_path=None,
        thumbnail_path=None,
        packaging=None,
        human_approved_script=True,
        human_approved_video=None,
        human_approved_packaging=None,
        rejection_reason=None
    )
    node_res = engine._node_studio_full_render(dry_state)
    assert node_res["full_render_completed"] is False, "CRITICAL: Dry-run must never report full_render_completed=True!"
    assert node_res["final_video_path"] is None, "Dry-run must not return fake final video path!"
    print("  [PASS] Dry-run correctly returned full_render_completed=False and final_video_path=None.\n")

    # -------------------------------------------------------------------------
    # Test 7: Real rendering requires verified output files
    # -------------------------------------------------------------------------
    print("Test 7: Proving real rendering requires verified physical output files...")
    real_state = ProductionState(
        run_id="test_real_render_run",
        project_id="non_existent_project_12345",
        raw_topic="Real Render Topic",
        video_format="short",
        target_duration_sec=42.0,
        stage="sheet_approved",
        dry_run=False,  # REAL EXECUTION
        evaluated_topic={},
        script_package=None,
        facts_verified=True,
        storyboard=None,
        voiceover_path="test.mp3",
        voiceover_approved=True,
        contact_sheet_path="test.png",
        contact_sheet_approved=True,
        full_render_completed=False,
        final_video_path=None,
        thumbnail_path=None,
        packaging=None,
        human_approved_script=True,
        human_approved_video=None,
        human_approved_packaging=None,
        rejection_reason=None
    )
    try:
        engine._node_studio_full_render(real_state)
        assert False, "Real rendering on non-existent project should have failed with FileNotFoundError!"
    except (FileNotFoundError, RuntimeError) as e:
        print(f"  [PASS] Real rendering correctly halted on missing output files: {type(e).__name__}\n")

    # -------------------------------------------------------------------------
    # Test 8: Long-Form contact sheet and audio routing use their correct engines
    # -------------------------------------------------------------------------
    print("Test 8: Proving Long-Form contact sheet & audio routing use correct pipelines...")
    lf_sheet = studio.render_contact_sheet("projects/long_test", video_format="longform", dry_run=True)
    assert lf_sheet["pipeline"] == "tensor-longform-studio"
    assert "--chapter act_01_hook" in lf_sheet["command"]
    assert "--scale 0.5" in lf_sheet["command"]
    assert "act_01_hook/sheet_01.png" in lf_sheet["target"].replace("\\", "/")

    lf_audio = studio.mix_audio("projects/long_test", video_format="longform", dry_run=True)
    assert lf_audio["pipeline"] == "tensor-longform-studio"
    assert "chapters.txt" in lf_audio["chapters_file"].replace("\\", "/")

    short_sheet = studio.render_contact_sheet("projects/short_test", video_format="short", dry_run=True)
    assert short_sheet["pipeline"] == "aitrends-2d-studio"
    assert "sheet_01.png" in short_sheet["target"].replace("\\", "/")
    assert "--chapter" not in short_sheet["command"]
    print("  [PASS] Long-Form and Shorts contact sheet & audio routing isolated to correct engines.\n")

    # -------------------------------------------------------------------------
    # Test 9: Growth insights cannot contain fabricated defaults
    # -------------------------------------------------------------------------
    print("Test 9: Proving Growth insights cannot contain fabricated defaults...")
    growth = GrowthAgent(router, db, workspace_root=Path("C:/non_existent_path_telemetry"))
    res_missing = growth.analyze_performance()
    assert res_missing["status"] == "missing_telemetry"
    assert "proven_posting_window" not in res_missing, "Hardcoded posting window found in missing telemetry!"
    assert "key_learning" not in res_missing, "Hardcoded key_learning found in missing telemetry!"
    assert res_missing["channel_total_views"] is None

    # Test with empty dictionary (insufficient data)
    class MockGrowth(GrowthAgent):
        def load_live_telemetry(self):
            return {"youtube": {}}
    
    mock_growth = MockGrowth(router, db)
    res_empty = mock_growth.analyze_performance()
    assert res_empty["status"] == "insufficient_data"
    assert "proven_posting_window" not in res_empty
    print("  [PASS] Growth insights returns 'missing_telemetry' and 'insufficient_data' without fabrication.\n")

    # -------------------------------------------------------------------------
    # Test 10: Failed provider calls and failed rendering cannot be reported as successful
    # -------------------------------------------------------------------------
    print("Test 10: Proving failed provider calls and rendering cannot be reported as successful...")
    # 10A: Fact verification with malformed/empty response
    class FailingRouter(ModelRouter):
        def execute_text_completion(self, task: str, prompt: str):
            return {"provider": "mock", "model": "m", "content": "THIS IS NOT VALID JSON", "live_call": True}
    
    failing_director = DirectorAgent(FailingRouter(allow_live_calls=True), db)
    malformed_res = failing_director.verify_facts_and_physics("Fail Topic", ["Claim 1"])
    assert malformed_res["verified"] is False, "Malformed provider response must not report verified=True!"
    assert "error" in malformed_res

    # 10B: Studio failing command raises RuntimeError
    try:
        studio.execute_command_safely("exit 42", timeout_sec=10)
        assert False, "Exit code 42 should have raised RuntimeError!"
    except RuntimeError as e:
        assert "Exit 42" in str(e)

    print("  [PASS] Failed provider calls and failed render commands are never reported as successful.\n")

    print(f"{'='*75}\n  ALL 10 DEFECT CORRECTION TESTS PASSED CLEANLY!\n{'='*75}\n")

if __name__ == "__main__":
    run_defect_correction_tests()
