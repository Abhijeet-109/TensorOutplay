import sqlite3
from pathlib import Path
from typing import Dict, Any, List, Optional, TypedDict
from langgraph.graph import StateGraph, END
from langgraph.checkpoint.sqlite import SqliteSaver

from production_os.config.env import settings
from production_os.agents.director import DirectorAgent, ScriptPackage
from production_os.agents.studio import StudioAgent
from production_os.agents.growth import GrowthAgent
from production_os.db.database import ProductionDatabase
from production_os.router.model_router import ModelRouter

class ProductionState(TypedDict):
    run_id: str
    project_id: str
    raw_topic: str
    video_format: str           # "short" or "longform"
    target_duration_sec: float
    stage: str
    dry_run: bool               # Controls dry-run simulation vs real GPU/ffmpeg execution
    
    # Director Outputs
    evaluated_topic: Optional[Dict[str, Any]]
    script_package: Optional[Dict[str, Any]]
    facts_verified: bool
    storyboard: Optional[Dict[str, Any]]
    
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
    
    # Human Approval Gates (Explicit boolean flags)
    human_approved_script: Optional[bool]
    human_approved_video: Optional[bool]
    human_approved_packaging: Optional[bool]
    
    # Error & Rejection audit trail
    rejection_reason: Optional[str]

class ProductionWorkflowEngine:
    """LangGraph deterministic state machine with SqliteSaver persistent checkpointing across process restarts,
    dynamic multi-format routing, explicit rejection barriers, and strict human approval gates."""

    def __init__(self, db: ProductionDatabase, router: ModelRouter, checkpointer_db_path: Optional[Path] = None):
        self.db = db
        self.router = router
        self.director = DirectorAgent(router, db)
        self.studio = StudioAgent(router, db)
        self.growth = GrowthAgent(router, db)
        
        # Checkpointer SQLite connection resolved dynamically inside workspace
        ckpt_path = checkpointer_db_path or settings.checkpoints_db_path
        ckpt_path.parent.mkdir(parents=True, exist_ok=True)
        self.ckpt_conn = sqlite3.connect(str(ckpt_path), check_same_thread=False)
        self.checkpointer = SqliteSaver(self.ckpt_conn)
        self.checkpointer.setup()

        self.graph = self._build_graph()

    def _node_research_and_facts(self, state: ProductionState) -> Dict[str, Any]:
        evaluated = self.director.evaluate_topic(state["raw_topic"], state.get("video_format", "short"))
        facts = self.director.verify_facts_and_physics(state["raw_topic"], [state["raw_topic"]])
        self.db.record_run(state["run_id"], state["project_id"], "research_and_facts")
        return {
            "stage": "research_and_facts",
            "evaluated_topic": evaluated,
            "facts_verified": facts.get("verified", False)
        }

    def _node_author_script(self, state: ProductionState) -> Dict[str, Any]:
        evaluated = state.get("evaluated_topic") or {}
        angle = evaluated.get("angle", "Sensory contrast")
        hook = evaluated.get("hook", f"{state['raw_topic']}. You still have seconds to act.")
        
        # Format-appropriate validation and duration assignment
        raw_fmt = state.get("video_format", "short").lower()
        is_long = raw_fmt in ["longform", "16:9", "documentary"]
        fmt = "longform" if is_long else "short"

        dur = state.get("target_duration_sec")
        if not dur or dur <= 0:
            dur = 480.0 if is_long else 42.0
        elif is_long and dur < 180.0:
            dur = 480.0  # Do not apply Shorts duration to Long-Form!
        elif not is_long and dur > 90.0:
            dur = 42.0   # Do not apply Long-Form duration to Shorts!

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

    def _node_author_storyboard(self, state: ProductionState) -> Dict[str, Any]:
        """Generates dynamic storyboard breakdown (shots for Shorts, acts for Long-Form) and persists to DB."""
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

    def _node_voiceover_ingestion(self, state: ProductionState) -> Dict[str, Any]:
        """Validates that audio file physically exists on disk and is not 0 bytes before approving Gate 2."""
        vo_path = state.get("voiceover_path")
        valid_vo = False
        if vo_path:
            p = Path(vo_path)
            # Support relative workspace paths or absolute
            resolved_p = p if p.is_absolute() else settings.workspace_root / p
            valid_vo = resolved_p.exists() and resolved_p.stat().st_size > 1024

        return {
            "stage": "voiceover_ingested" if valid_vo else "awaiting_voiceover",
            "voiceover_approved": valid_vo,
            "rejection_reason": None if valid_vo else "Audio file missing or empty"
        }

    def _node_studio_build_and_sheet(self, state: ProductionState) -> Dict[str, Any]:
        fmt = state.get("video_format", "short")
        pipeline = self.studio.route_pipeline(fmt)
        self.studio.verify_assets_and_rigs(pipeline)
        proj_path = f"projects/{state['project_id']}"
        dry_run = state.get("dry_run", False)
        
        sheet_res = self.studio.render_contact_sheet(proj_path, video_format=fmt, dry_run=dry_run)
        
        # Real execution must physically verify file presence
        if not dry_run and not sheet_res.get("verified", False):
            target_p = Path(sheet_res["target"])
            if not target_p.exists() or target_p.stat().st_size == 0:
                raise FileNotFoundError(f"Contact sheet failed to render at: {target_p}")

        self.db.record_run(state["run_id"], state["project_id"], "contact_sheet_generated", status="paused_approval")
        return {
            "stage": "contact_sheet_generated",
            "contact_sheet_path": sheet_res["target"] if (sheet_res.get("verified") or not dry_run) else None
        }

    def _node_studio_full_render(self, state: ProductionState) -> Dict[str, Any]:
        fmt = state.get("video_format", "short")
        proj_path = f"projects/{state['project_id']}"
        dry_run = state.get("dry_run", False)

        render_res = self.studio.render_full_video(proj_path, video_format=fmt, dry_run=dry_run)
        mix_res = self.studio.mix_audio(proj_path, video_format=fmt, dry_run=dry_run)

        # In dry run mode: NEVER report completed render or successful artifact paths
        if dry_run:
            self.db.record_run(state["run_id"], state["project_id"], "dry_run_render_inspected")
            return {
                "stage": "dry_run_render_inspected",
                "full_render_completed": False,
                "final_video_path": None,
                "thumbnail_path": None
            }

        # Real execution: independently verify audio and video physical artifacts
        mix_p = Path(mix_res["target_wav"])
        if not mix_p.exists() or mix_p.stat().st_size == 0:
            raise FileNotFoundError(f"Audio mix output missing or empty: {mix_p}")

        render_p = Path(render_res["target_mp4"])
        if not render_p.exists() or render_p.stat().st_size == 0:
            raise FileNotFoundError(f"Video render output missing or empty: {render_p}")

        dur = state.get("target_duration_sec") or (480.0 if fmt in ["longform", "16:9"] else 42.0)
        faded_mp4 = self.studio.apply_audio_tail_fade(
            str(render_p),
            duration_sec=dur,
            dry_run=False
        )
        if not Path(faded_mp4).exists() or Path(faded_mp4).stat().st_size == 0:
            raise FileNotFoundError(f"Faded master video missing or empty: {faded_mp4}")

        thumb_out = (
            f"03_Content/Long_Form/Exported_Videos/{state['project_id']}/thumb_1920x1080.png"
            if fmt in ["longform", "16:9"] else
            f"03_Content/Short_Form/Exported_Videos/{state['project_id']}/thumb_1080x1920.png"
        )
        thumb_res = self.studio.generate_master_thumbnail(
            video_path=faded_mp4,
            scene_t=7.0,
            mascot_t=3.0,
            line1=state["raw_topic"].upper()[:16],
            line2="JUST HAPPENED.",
            accent="#38bdf8",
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

    def _node_growth_packaging(self, state: ProductionState) -> Dict[str, Any]:
        topic = state["raw_topic"]
        script_pkg = state.get("script_package") or {}
        hook = script_pkg.get("hook_line", f"{topic}.")
        cta = script_pkg.get("cta_line", "What do you do?")
        twist = state.get("evaluated_topic", {}).get("core_twist", "")

        pkg = self.growth.generate_packaging(topic, hook, cta, twist)
        self.db.record_run(state["run_id"], state["project_id"], "completed", status="completed")
        return {
            "stage": "completed",
            "packaging": pkg
        }

    # Strict Gate Conditionals (Fails closed on False or None; halts on Rejection)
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

    def _build_graph(self) -> Any:
        workflow = StateGraph(ProductionState)

        workflow.add_node("research_and_facts", self._node_research_and_facts)
        workflow.add_node("author_script", self._node_author_script)
        workflow.add_node("author_storyboard", self._node_author_storyboard)
        workflow.add_node("voiceover_ingestion", self._node_voiceover_ingestion)
        workflow.add_node("studio_build_and_sheet", self._node_studio_build_and_sheet)
        workflow.add_node("studio_full_render", self._node_studio_full_render)
        workflow.add_node("growth_packaging", self._node_growth_packaging)

        workflow.set_entry_point("research_and_facts")
        workflow.add_edge("research_and_facts", "author_script")
        workflow.add_edge("author_script", "author_storyboard")

        # Routing with Explicit Approval Gates
        workflow.add_conditional_edges(
            "author_storyboard",
            self._gate_script_approved,
            {
                "voiceover_ingestion": "voiceover_ingestion",
                "pause_for_script_approval": END
            }
        )

        workflow.add_conditional_edges(
            "voiceover_ingestion",
            self._gate_voiceover_provided,
            {
                "studio_build_and_sheet": "studio_build_and_sheet",
                "pause_for_voiceover": END
            }
        )

        workflow.add_conditional_edges(
            "studio_build_and_sheet",
            self._gate_sheet_approved,
            {
                "studio_full_render": "studio_full_render",
                "pause_for_sheet_approval": END
            }
        )

        workflow.add_conditional_edges(
            "studio_full_render",
            self._gate_video_approved,
            {
                "growth_packaging": "growth_packaging",
                "pause_for_video_approval": END
            }
        )

        workflow.add_edge("growth_packaging", END)
        return workflow.compile(checkpointer=self.checkpointer)
