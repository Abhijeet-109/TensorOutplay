import os
import sys
import sqlite3
from pathlib import Path

WORKSPACE_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(WORKSPACE_ROOT))

from production_os.config.env import settings, validate_startup
from production_os.db.database import ProductionDatabase
from production_os.router.model_router import ModelRouter
from production_os.agents.director import DirectorAgent, ScriptPackage
from production_os.agents.studio import StudioAgent
from production_os.agents.growth import GrowthAgent
from production_os.orchestrator.engine import ProductionWorkflowEngine, ProductionState
from production_os.intake.intake_engine import ProductionIntakeEngine, ProductionConfig
from production_os.learning.learning_engine import LearningEngine

def run_integrity_suite():
    print(f"\n{'='*75}\n  PRODUCTION OS COMPLETE INTEGRITY & ARCHITECTURE VERIFICATION SUITE\n{'='*75}\n")

    # 1. Environment & Startup Validation
    print("1. Testing Environment & Startup Validation...")
    status = validate_startup()
    assert status["status"] == "ready", f"Startup check failed: {status['issues']}"
    assert settings.workspace_root == WORKSPACE_ROOT
    print("  [PASS] Startup check verified workspace and provider availability.\n")

    # 2. Key Privacy & String Representation Protection
    print("2. Testing Zero Key Leakage Safeguard...")
    router = ModelRouter(allow_live_calls=False)
    router_str = str(router)
    for key in [settings.groq_api_key, settings.openrouter_api_key, settings.openai_api_key]:
        if key and len(key) > 8:
            assert key not in router_str, "CRITICAL: API key exposed in ModelRouter.__repr__!"
    print("  [PASS] Zero key leakage verified in system string representations.\n")

    # 3. Provider Boundary Isolation (Only Groq, OpenRouter, OpenAI)
    print("3. Testing Provider Boundaries...")
    for provider in ["gemini", "anthropic", "claude", "grok", "xai"]:
        try:
            router.task_routes["illegal"] = type("R", (), {"provider": provider, "model": "m", "temperature": 0.5})()
            router.get_route("illegal")
            assert False, f"Did not block illegal provider: {provider}"
        except ValueError:
            pass
    print("  [PASS] Unauthorized providers strictly blocked.\n")

    # 4. Database Schema Completeness
    print("4. Testing Database Schema Tables & Operations...")
    db = ProductionDatabase()
    with db.get_connection() as conn:
        tables = [r[0] for r in conn.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()]
        required_tables = [
            "projects", "runs", "approvals", "api_usage",
            "production_learnings", "assets", "storyboards",
            "execution_records", "analytics_snapshots", "learning_proposals"
        ]
        for t in required_tables:
            assert t in tables, f"Missing table in SQLite schema: {t}"
    print(f"  [PASS] All {len(required_tables)} SQLite schema tables verified.\n")

    # 5. Controlled Learning Engine System
    print("5. Testing Controlled Learning Engine...")
    le = LearningEngine(db)
    prop_id = le.propose_improvement(
        category="render",
        rule_name="test_rule_no_drop",
        proposed_change="Ensure 30fps constant framerate",
        evidence="Observed jitter on 24fps test"
    )
    assert prop_id > 0
    pending = le.list_pending_proposals()
    assert any(p["id"] == prop_id for p in pending)
    
    # Approve proposal and ensure it graduates to production_learnings
    ok = le.review_proposal(prop_id, "approved")
    assert ok is True
    active = le.get_active_rules()
    assert any(r["rule_name"] == "test_rule_no_drop" for r in active)
    print("  [PASS] Learning engine proposes, stages, and graduates rules with human approval.\n")

    # 6. Director Multi-Format Storyboard & Scientific Verification
    print("6. Testing Director Multi-Format Storyboards & Verification...")
    director = DirectorAgent(router, db)
    
    # Shorts Storyboard
    sb_short = director.generate_storyboard("What If Gravity Stopped", "short")
    assert sb_short["format"] == "short"
    assert "shots" in sb_short
    assert len(sb_short["shots"]) >= 5
    
    # Long-Form Storyboard
    sb_long = director.generate_storyboard("What If Gravity Stopped", "longform")
    assert sb_long["format"] == "longform"
    assert "acts" in sb_long
    assert len(sb_long["acts"]) == 6
    print("  [PASS] Multi-format storyboard generation verified (Shorts shots vs Long-Form 6 acts).\n")

    # 7. Studio Safe Execution & Duration Tracking
    print("7. Testing Studio Execution Logging...")
    studio = StudioAgent(router, db)
    res = studio.execute_command_safely("Write-Output 'studio_test_ok'", timeout_sec=10, stage="test_stage")
    assert "studio_test_ok" in res.stdout
    with db.get_connection() as conn:
        rec = conn.execute("SELECT * FROM execution_records WHERE stage='test_stage' ORDER BY id DESC LIMIT 1").fetchone()
        assert rec is not None
        assert rec["exit_code"] == 0
    print("  [PASS] Studio local execution and telemetry logged to database.\n")

    # 8. Intake Configuration Validation
    print("8. Testing Intake Validation Engine...")
    intake = ProductionIntakeEngine()
    valid_cfg = intake.validate_config({
        "raw_topic": "What If The Moon Vanished",
        "video_format": "9:16 Vertical Short",
        "target_duration_sec": 45.0
    })
    assert isinstance(valid_cfg, ProductionConfig)
    assert valid_cfg.video_format == "short"
    assert valid_cfg.target_duration_sec == 45.0

    # Invalid empty topic must raise ValueError
    try:
        intake.validate_config({"raw_topic": "   "})
        assert False, "Allowed empty topic!"
    except ValueError:
        pass

    # Invalid negative duration must raise ValueError
    try:
        intake.validate_config({"raw_topic": "Valid Topic", "target_duration_sec": -5})
        assert False, "Allowed negative duration!"
    except ValueError:
        pass
    print("  [PASS] Intake configuration validation enforces format, duration, and topic integrity.\n")

    # 9. Growth Metadata & Telemetry Snapshot
    print("9. Testing Growth Metadata & Analytics Snapshots...")
    growth = GrowthAgent(router, db)
    pkg = growth.generate_packaging("Sun Vanished", "The sun is gone.", "Comment below")
    assert "youtube" in pkg and "instagram" in pkg
    # Enforcement: no hashtags in titles
    assert "#" not in pkg["youtube"]["title"]
    assert "#" not in pkg["instagram"]["first_line"]

    db.save_analytics_snapshot("sun-vanished", "youtube", {"views": 1000, "avd": 0.85})
    with db.get_connection() as conn:
        snap = conn.execute("SELECT * FROM analytics_snapshots WHERE project_id='sun-vanished'").fetchone()
        assert snap is not None
    print("  [PASS] Growth packaging rules and analytics snapshot persistence verified.\n")

    print(f"{'='*75}\n  ALL 9 INTEGRITY SUITE TESTS PASSED PERFECTLY!\n{'='*75}\n")

if __name__ == "__main__":
    run_integrity_suite()
