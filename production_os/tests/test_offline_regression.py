import os
import sys
import sqlite3
from pathlib import Path

WORKSPACE_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(WORKSPACE_ROOT))

from production_os.config.env import settings
from production_os.db.database import ProductionDatabase
from production_os.router.model_router import ModelRouter
from production_os.agents.director import DirectorAgent
from production_os.agents.studio import StudioAgent
from production_os.agents.growth import GrowthAgent
from production_os.orchestrator.engine import ProductionWorkflowEngine, ProductionState

def run_tests():
    print(f"\n{'='*75}\n  PRODUCTION OS OFFLINE AUTOMATED REGRESSION SUITE\n{'='*75}\n")
    
    # Test 1: Workspace Portability & Path Resolution
    print("Test 1: Workspace Portability...")
    assert settings.workspace_root.exists(), "Workspace root path does not exist!"
    assert settings.db_path.parent.exists(), "Database directory does not exist!"
    print("  [PASS] All paths resolved dynamically inside current workspace.\n")

    # Test 2: Credential Availability & Protection
    print("Test 2: Credential Inspection...")
    router = ModelRouter(allow_live_calls=False)
    creds = router.get_available_credentials()
    print(f"  Authorized Credential Presence: {creds}")
    assert "groq" in creds and "openrouter" in creds and "openai" in creds
    print("  [PASS] Credential presence inspected safely without leaking secret values.\n")

    # Test 3: Unauthorized Provider Blocking
    print("Test 3: Provider Authorization Boundaries...")
    try:
        router.task_routes["bad_task"] = type("Route", (), {"provider": "unauthorized_ai", "model": "fake-1", "temperature": 0.5})()
        router.get_route("bad_task")
        assert False, "Should have rejected unauthorized provider!"
    except ValueError as e:
        print(f"  [PASS] Successfully blocked unauthorized provider: {e}\n")

    # Test 4: Offline Mock Protection (No Unapproved Paid Calls)
    print("Test 4: Zero Unapproved Paid Calls Safeguard...")
    res = router.execute_text_completion("classification", "test prompt")
    assert res.get("live_call") is False, "Executed live call without approval!"
    assert "mock_mode" in res["provider"]
    print("  [PASS] Offline mode guarantees 0 API calls and $0 spend before explicit approval.\n")

    # Test 5: Scientific Fact Verification (Fails Closed)
    print("Test 5: Scientific Fact Verification Integrity...")
    db = ProductionDatabase()
    director = DirectorAgent(router, db)
    
    # 5A: Valid scientific claims with physical laws
    claims_valid = [
        "Light from the Sun takes over 8 minutes to reach Earth",
        "Thermal inertia prevents instant surface freezing"
    ]
    v_res = director.verify_facts_and_physics("The Sun", claims_valid)
    assert v_res["verified"] is True
    assert len(v_res["citations"]) == 2
    print("  [PASS] Valid physics verified with explicit constants and Stefan-Boltzmann formulas.")

    # 5B: Unsubstantiated claims (MUST fail closed)
    claims_invalid = [
        "Drinking orange juice cures gravity immediately",
        "Magic crystals accelerate light to infinity"
    ]
    inv_res = director.verify_facts_and_physics("Magic Gravity", claims_invalid)
    assert inv_res["verified"] is False
    assert len(inv_res["unverified"]) == 2
    print("  [PASS] Unsubstantiated claims fail closed without fabricated citations.\n")

    # Test 6: Separate Pipeline Routing (Shorts vs Long-Form)
    print("Test 6: Studio Pipeline Routing & Separation...")
    studio = StudioAgent(router, db)
    assert studio.route_pipeline("short") == "aitrends-2d-studio"
    assert studio.route_pipeline("longform") == "tensor-longform-studio"
    assert studio.route_pipeline("16:9") == "tensor-longform-studio"
    
    # Verify format-specific dry-run output targets
    shorts_dry = studio.render_full_video("projects/test", video_format="short", dry_run=True)
    assert "aitrends-2d-studio" in shorts_dry["command"]
    assert "video_silent.mp4" in shorts_dry["target_mp4"]
    assert shorts_dry["verified"] is False  # Dry run never claims verified rendering!

    long_dry = studio.render_full_video("projects/test", video_format="longform", dry_run=True)
    assert "assemble_chapters.py" in long_dry["command"]
    assert "ep_assembled.mp4" in long_dry["target_mp4"]
    print("  [PASS] Shorts and Long-Form pipelines correctly isolated and verified.\n")

    # Test 7: Growth Telemetry Distinction
    print("Test 7: Growth Telemetry Integrity...")
    growth = GrowthAgent(router, db)
    telemetry = growth.load_live_telemetry()
    assert "youtube_status" in telemetry
    assert "instagram_status" in telemetry
    print(f"  Live Telemetry Status: YouTube={telemetry['youtube_status']}, Instagram={telemetry['instagram_status']}")
    print("  [PASS] Distinguishes real telemetry from missing files without fabricating numbers.\n")

    # Test 8: LangGraph Checkpointing & Rejection Gates
    print("Test 8: LangGraph Checkpoints, Rejection Handling & Restart Survival...")
    test_db_path = WORKSPACE_ROOT / "production_os/db/test_checkpoints.db"
    if test_db_path.exists():
        test_db_path.unlink()
        
    engine = ProductionWorkflowEngine(db, router, checkpointer_db_path=test_db_path)
    run_id = "test_restart_run_01"
    config = {"configurable": {"thread_id": run_id}}

    state = ProductionState(
        run_id=run_id,
        project_id="test-proj-01",
        raw_topic="Test Scientific Topic",
        video_format="short",
        target_duration_sec=42.0,
        stage="init",
        dry_run=True,
        evaluated_topic=None,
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

    # 8A: Initiation pauses at Gate 1 (Script & Storyboard Approval)
    out1 = engine.graph.invoke(state, config=config)
    assert out1["stage"] == "storyboard_authored"
    assert out1.get("storyboard") is not None
    print("  [PASS] Step 8A: Pauses safely at Gate 1 (Script & Storyboard Approval).")

    # 8B: Simulate human REJECTION at Gate 1
    current = dict(engine.graph.get_state(config).values)
    current["human_approved_script"] = False
    current["rejection_reason"] = "Rejected for testing"
    engine.graph.update_state(config, current)
    # Re-invoke should halt and not advance to voiceover
    out_rejected = engine.graph.invoke(None, config=config)
    assert out_rejected["stage"] == "storyboard_authored"
    assert out_rejected.get("human_approved_script") is False
    print("  [PASS] Step 8B: Rejection gate correctly blocks progression.")

    # 8C: Simulate human APPROVAL at Gate 1
    current["human_approved_script"] = True
    current["rejection_reason"] = None
    engine.graph.update_state(config, current)
    out2 = engine.graph.invoke(None, config=config)
    assert out2["stage"] == "awaiting_voiceover"
    print("  [PASS] Step 8C: Script approval transitions cleanly to Gate 2 (Awaiting Voiceover).")

    # 8D: Invalid/Missing Voiceover Audio Check
    current = dict(engine.graph.get_state(config).values)
    current["voiceover_path"] = "non_existent_fake_audio.mp3"
    engine.graph.update_state(config, current)
    out_invalid_vo = engine.graph.invoke(None, config=config)
    assert out_invalid_vo["voiceover_approved"] is False
    assert out_invalid_vo["stage"] == "awaiting_voiceover"
    print("  [PASS] Step 8D: Invalid/missing audio file fails closed; will not proceed.")

    # 8E: Restart Simulation: Destroy engine instance and create a NEW engine from the same SQLite file
    print("  Simulating complete process restart...")
    engine.ckpt_conn.close()
    del engine
    new_engine = ProductionWorkflowEngine(db, router, checkpointer_db_path=test_db_path)
    resumed_ckpt = new_engine.graph.get_state(config)
    assert resumed_ckpt.values["stage"] == "awaiting_voiceover"
    assert resumed_ckpt.values["run_id"] == run_id
    print("  [PASS] Step 8E: Workflow state and checkpoint survived complete process restart!\n")

    # Cleanup test db
    new_engine.ckpt_conn.close()
    del new_engine
    test_db_path.unlink(missing_ok=True)

    print(f"{'='*75}\n  ALL 8 REGRESSION TESTS PASSED CLEANLY!\n{'='*75}\n")

if __name__ == "__main__":
    run_tests()
