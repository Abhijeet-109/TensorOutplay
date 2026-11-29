import sys
import argparse
from pathlib import Path

# Resolve workspace root dynamically
WORKSPACE_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(WORKSPACE_ROOT))

from production_os.db.database import ProductionDatabase
from production_os.router.model_router import ModelRouter
from production_os.orchestrator.engine import ProductionWorkflowEngine, ProductionState
from production_os.intake.intake_engine import ProductionIntakeEngine
from production_os.learning.learning_engine import LearningEngine
from production_os.config.env import validate_startup

def main():
    parser = argparse.ArgumentParser(description="Stick Man Production OS CLI")
    subparsers = parser.add_subparsers(dest="command", help="Available commands")

    # Learnings command
    subparsers.add_parser("learnings", help="Display verified production rules & learnings")

    # Lock release command
    unlock_parser = subparsers.add_parser("unlock", help="Release active run lock manually if a process crashed")
    unlock_parser.add_argument("--run-id", required=True, help="Run ID to unlock")

    # Intake command
    intake_parser = subparsers.add_parser("intake", help="Generate conversational intake questionnaire")
    intake_parser.add_argument("--topic", default=None, help="Optional topic proposal")

    # Start Run command
    run_parser = subparsers.add_parser("start-run", help="Start a new production run with full checkpoints")
    run_parser.add_argument("--project", required=True, help="Project slug (e.g. safe-test-01)")
    run_parser.add_argument("--topic", required=True, help="Video topic")
    run_parser.add_argument("--format", default="short", choices=["short", "longform"], help="Video format")
    run_parser.add_argument("--duration", type=float, default=None, help="Target duration in seconds (defaults: 42s for Shorts, 480s for Long-Form)")
    run_parser.add_argument("--mock", action="store_true", help="Explicitly enable offline mock mode for testing (defaults to live authorized API)")
    run_parser.add_argument("--dry-run", action="store_true", help="Execute studio rendering in dry-run mode without GPU render")

    # Resume Gate command
    resume_parser = subparsers.add_parser("resume-run", help="Resume run after approving a gate")
    resume_parser.add_argument("--run-id", required=True, help="Run ID")
    resume_parser.add_argument("--project", required=True, help="Project slug")
    resume_parser.add_argument("--approve-script", action="store_true", help="Approve script (Gate 1)")
    resume_parser.add_argument("--reject-script", action="store_true", help="Reject script (Gate 1)")
    resume_parser.add_argument("--voiceover-path", default=None, help="Path to approved VO audio (Gate 2)")
    resume_parser.add_argument("--approve-sheet", action="store_true", help="Approve contact sheet (Gate 3)")
    resume_parser.add_argument("--reject-sheet", action="store_true", help="Reject contact sheet (Gate 3)")
    resume_parser.add_argument("--approve-video", action="store_true", help="Approve final video (Gate 4)")
    resume_parser.add_argument("--mock", action="store_true", help="Explicitly enable offline mock mode for testing")
    resume_parser.add_argument("--dry-run", action="store_true", help="Execute studio rendering in dry-run mode")

    # Costs command
    cost_parser = subparsers.add_parser("costs", help="Check API token usage and costs for a run")
    cost_parser.add_argument("--run-id", required=True, help="Run ID")

    # Proposals command
    prop_parser = subparsers.add_parser("proposals", help="Manage learning proposals")
    prop_parser.add_argument("--list", action="store_true", help="List pending proposals")
    prop_parser.add_argument("--approve", type=int, default=None, help="Approve proposal ID")
    prop_parser.add_argument("--reject", type=int, default=None, help="Reject proposal ID")

    # Check command
    subparsers.add_parser("check", help="Validate runtime environment and provider credentials")

    args = parser.parse_args()
    db = ProductionDatabase()

    if args.command == "unlock":
        db.release_run_lock(args.run_id)
        print(f"[OK] Released lock for run '{args.run_id}'.")
        return

    if args.command == "check":
        status = validate_startup()
        print(f"\n{'='*60}\n  PRODUCTION OS RUNTIME VALIDATION\n{'='*60}")
        print(f"Status: {status['status'].upper()}")
        print(f"Workspace: {status['workspace_root']}")
        print(f"Configured Providers: Groq={status['providers']['groq']}, OpenRouter={status['providers']['openrouter']}, OpenAI={status['providers']['openai']}")
        if status["issues"]:
            print("Issues:")
            for issue in status["issues"]:
                print(f"  • {issue}")
        else:
            print("All core paths and providers ready for execution.")
        print()
        return

    if args.command == "proposals":
        le = LearningEngine(db)
        if args.approve is not None:
            ok = le.review_proposal(args.approve, "approved")
            print(f"Proposal {args.approve}: {'Approved and saved to production rules' if ok else 'Failed to update'}")
        elif args.reject is not None:
            ok = le.review_proposal(args.reject, "rejected")
            print(f"Proposal {args.reject}: {'Rejected' if ok else 'Failed to update'}")
        else:
            props = le.list_pending_proposals()
            print(f"\n{'='*60}\n  PENDING LEARNING PROPOSALS ({len(props)})\n{'='*60}")
            for p in props:
                print(f"ID: {p['id']} | Category: {p['category']} | Rule: {p['rule_name']}")
                print(f"  Proposed: {p['proposed_change']}")
                if p.get('evidence'):
                    print(f"  Evidence: {p['evidence']}")
                print()
        return

    if args.command == "learnings":
        learnings = db.get_learnings()
        print(f"\n{'='*75}\n  VERIFIED PRODUCTION RULES & GUARDRAILS ({len(learnings)} Active)\n{'='*75}")
        for l in learnings:
            print(f"[{l['severity'].upper()}] {l['category']} -> {l['rule_name']}")
            print(f"  Description: {l['description']}")
            print(f"  Fix Action:  {l['fix_action']}\n")

    elif args.command == "intake":
        engine = ProductionIntakeEngine()
        q = engine.generate_intake_questionnaire(args.topic)
        print(f"\n{q['prompt']}\n")
        for item in q["questions"]:
            print(f"• {item['question']}")
            if "options" in item:
                print(f"   Choices: {', '.join(item['options'])}")
            print(f"   Current Default: {item.get('default') or item.get('current')}\n")

    elif args.command == "start-run":
        # Default to live authorized API calls in production; mock mode is only enabled via explicit flag
        allow_live_calls = not getattr(args, "mock", False)
        router = ModelRouter(allow_live_calls=allow_live_calls, db=db)
        engine = ProductionWorkflowEngine(db, router)
        run_id = f"run_{args.project}"

        # Enforce active-run lock so overlapping productions are blocked
        if not db.acquire_run_lock(run_id, args.project):
            print(f"[BLOCKED] Another production run is currently active. Complete or release the active lock before starting '{run_id}'.")
            return

        config = {"configurable": {"thread_id": run_id}}
        
        # Format-appropriate default duration
        target_dur = args.duration
        if target_dur is None:
            target_dur = 480.0 if args.format == "longform" else 42.0

        state = ProductionState(
            run_id=run_id,
            project_id=args.project,
            raw_topic=args.topic,
            video_format=args.format,
            target_duration_sec=target_dur,
            stage="init",
            dry_run=getattr(args, "dry_run", False),
            evaluated_topic=None,
            script_package=None,
            facts_verified=False,
            storyboard=None,
            asset_manifest=None,
            animation_plan=None,
            voiceover_path=None,
            voiceover_approved=False,
            contact_sheet_path=None,
            contact_sheet_approved=False,
            full_render_completed=False,
            final_video_path=None,
            thumbnail_path=None,
            packaging=None,
            packaging_paths=None,
            final_report=None,
            supervisor_passed=None,
            supervisor_failures=None,
            supervisor_warnings=None,
            human_approved_script=None,
            human_approved_video=None,
            rejection_reason=None
        )
        
        out = engine.graph.invoke(state, config=config)
        mode_label = "OFFLINE MOCK" if getattr(args, "mock", False) else "LIVE AUTHORIZED RUNTIME"
        print(f"\n[OK] Run '{run_id}' initiated in {mode_label} mode and checkpointed to SQLite!")
        print(f"Format: {args.format.upper()} ({int(target_dur)}s target)")
        print(f"Current State: {out['stage']}")
        print(f"Hook Line: {out.get('script_package', {}).get('hook_line')}")
        print("\n[PAUSED AT GATE 1] Awaiting human approval for script and storyboard before proceeding.")
        print(f"Run this to approve: python production_os/cli.py resume-run --run-id {run_id} --project {args.project} --approve-script\n")

    elif args.command == "resume-run":
        allow_live_calls = not getattr(args, "mock", False)
        router = ModelRouter(allow_live_calls=allow_live_calls, db=db)
        router.set_run_id(args.run_id)
        engine = ProductionWorkflowEngine(db, router)
        config = {"configurable": {"thread_id": args.run_id}}

        checkpoint = engine.graph.get_state(config)
        if not checkpoint.values:
            print(f"Error: No checkpoint found for thread '{args.run_id}'")
            return

        current_state = dict(checkpoint.values)
        if hasattr(args, "dry_run") and args.dry_run:
            current_state["dry_run"] = True

        if args.reject_script:
            current_state["human_approved_script"] = False
            current_state["rejection_reason"] = "Script rejected by human producer"
            db.release_run_lock(args.run_id)
            print("[Gate 1 REJECTED] Script rejected. Workflow halted and run lock released.")
            engine.graph.update_state(config, current_state)
            return

        if args.approve_script:
            current_state["human_approved_script"] = True
            print("[Gate 1] Script approved by human producer.")

        if args.voiceover_path:
            current_state["voiceover_path"] = args.voiceover_path
            print(f"[Gate 2] Ingesting voiceover: {args.voiceover_path}")

        if args.reject_sheet:
            current_state["contact_sheet_approved"] = False
            current_state["rejection_reason"] = "Contact sheet rejected by visual QC"
            db.release_run_lock(args.run_id)
            print("[Gate 3 REJECTED] Contact sheet rejected. GPU render halted and run lock released.")
            engine.graph.update_state(config, current_state)
            return

        if args.approve_sheet:
            current_state["contact_sheet_approved"] = True
            print("[Gate 3] Contact sheet approved.")

        if args.approve_video:
            current_state["human_approved_video"] = True
            print("[Gate 4] Final video approved.")

        # Resume execution from checkpoint
        out = engine.graph.invoke(current_state, config=config)
        print(f"\n[RESUMED] New Stage Reached: {out['stage']}")
        if out.get("rejection_reason"):
            print(f"[STATUS] {out['rejection_reason']}")
        if out.get("packaging"):
            print("[Packaging Generated]:", out["packaging"]["youtube"]["title"])
        if out.get("final_report"):
            rep = out["final_report"]
            print(f"[Final Report]: status={rep.get('completion_status')} | report={rep.get('report_path')}")
            for k, v in (rep.get("deliverables") or {}).items():
                print(f"  - {k}: {v}")

    elif args.command == "costs":
        costs = db.get_run_costs(args.run_id)
        print(f"\nRun ID: {args.run_id}")
        print(f"Total Tokens: {costs['total_tokens']:,}")
        print(f"Total Cost: ${costs['total_cost_usd']:.5f} USD\n")

    else:
        parser.print_help()

if __name__ == "__main__":
    main()
