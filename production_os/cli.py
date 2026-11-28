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

def main():
    parser = argparse.ArgumentParser(description="Stick Man Production OS CLI")
    subparsers = parser.add_subparsers(dest="command", help="Available commands")

    # Learnings command
    subparsers.add_parser("learnings", help="Display verified production rules & learnings")

    # Intake command
    intake_parser = subparsers.add_parser("intake", help="Generate conversational intake questionnaire")
    intake_parser.add_argument("--topic", default=None, help="Optional topic proposal")

    # Start Run command
    run_parser = subparsers.add_parser("start-run", help="Start a new production run with full checkpoints")
    run_parser.add_argument("--project", required=True, help="Project slug (e.g. safe-test-01)")
    run_parser.add_argument("--topic", required=True, help="Video topic")
    run_parser.add_argument("--format", default="short", choices=["short", "longform"], help="Video format")
    run_parser.add_argument("--duration", type=float, default=42.0, help="Target duration in seconds")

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

    # Costs command
    cost_parser = subparsers.add_parser("costs", help="Check API token usage and costs for a run")
    cost_parser.add_argument("--run-id", required=True, help="Run ID")

    args = parser.parse_args()
    db = ProductionDatabase()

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
        router = ModelRouter(allow_live_calls=False)
        engine = ProductionWorkflowEngine(db, router)
        run_id = f"run_{args.project}"
        config = {"configurable": {"thread_id": run_id}}
        
        state = ProductionState(
            run_id=run_id,
            project_id=args.project,
            raw_topic=args.topic,
            video_format=args.format,
            target_duration_sec=args.duration,
            stage="init",
            evaluated_topic=None,
            script_package=None,
            facts_verified=False,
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
        
        out = engine.graph.invoke(state, config=config)
        print(f"\n[OK] Run '{run_id}' initiated and checkpointed to SQLite!")
        print(f"Current State: {out['stage']}")
        print(f"Hook Line: {out.get('script_package', {}).get('hook_line')}")
        print("\n[PAUSED AT GATE 1] Awaiting human approval for script before proceeding.")
        print(f"Run this to approve: python production_os/cli.py resume-run --run-id {run_id} --project {args.project} --approve-script\n")

    elif args.command == "resume-run":
        router = ModelRouter(allow_live_calls=False)
        engine = ProductionWorkflowEngine(db, router)
        config = {"configurable": {"thread_id": args.run_id}}

        checkpoint = engine.graph.get_state(config)
        if not checkpoint.values:
            print(f"Error: No checkpoint found for thread '{args.run_id}'")
            return

        current_state = dict(checkpoint.values)

        if args.reject_script:
            current_state["human_approved_script"] = False
            current_state["rejection_reason"] = "Script rejected by human producer"
            print("[Gate 1 REJECTED] Script rejected. Workflow halted.")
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
            print("[Gate 3 REJECTED] Contact sheet rejected. GPU render halted.")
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

    elif args.command == "costs":
        costs = db.get_run_costs(args.run_id)
        print(f"\nRun ID: {args.run_id}")
        print(f"Total Tokens: {costs['total_tokens']:,}")
        print(f"Total Cost: ${costs['total_cost_usd']:.5f} USD\n")

    else:
        parser.print_help()

if __name__ == "__main__":
    main()
