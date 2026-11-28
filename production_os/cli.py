import sys
import argparse
from pathlib import Path
sys.path.insert(0, str(Path("e:/Youtube/Stick Man Story Generation")))

from production_os.db.database import ProductionDatabase
from production_os.router.model_router import ModelRouter
from production_os.orchestrator.engine import ProductionWorkflowEngine, ProductionState

def main():
    parser = argparse.ArgumentParser(description="Stick Man Production OS CLI")
    subparsers = parser.add_subparsers(dest="command", help="Available commands")

    # Learnings command
    subparsers.add_parser("learnings", help="Display verified production rules & learnings")

    # Start Run command
    run_parser = subparsers.add_parser("start-run", help="Start a new production run")
    run_parser.add_argument("--project", required=True, help="Project slug (e.g. sun-vanished)")
    run_parser.add_argument("--topic", required=True, help="Video topic")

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

    elif args.command == "start-run":
        router = ModelRouter()
        engine = ProductionWorkflowEngine(db, router)
        run_id = f"run_{args.project}_{int(Path.cwd().stat().st_mtime)}"
        
        state = ProductionState(
            run_id=run_id,
            project_id=args.project,
            raw_topic=args.topic,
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
            human_approved_script=False,
            human_approved_video=False,
            human_approved_packaging=False
        )
        
        out = engine.graph.invoke(state)
        print(f"\n[OK] Run '{run_id}' initiated successfully!")
        print(f"Current State: {out['stage']}")
        print(f"Hook Line: {out.get('script_package', {}).get('hook_line')}")
        print("\n[PAUSED AT GATE 1] Awaiting human approval for script before proceeding to voiceover ingestion.")

    elif args.command == "costs":
        costs = db.get_run_costs(args.run_id)
        print(f"\nRun ID: {args.run_id}")
        print(f"Total Tokens: {costs['total_tokens']:,}")
        print(f"Total Cost: ${costs['total_cost_usd']:.5f} USD\n")

    else:
        parser.print_help()

if __name__ == "__main__":
    main()
