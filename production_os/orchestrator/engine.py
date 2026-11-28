from typing import Dict, Any, List, Optional, TypedDict
from langgraph.graph import StateGraph, END
from production_os.agents.director import DirectorAgent, ScriptPackage
from production_os.agents.studio import StudioAgent
from production_os.agents.growth import GrowthAgent
from production_os.db.database import ProductionDatabase
from production_os.router.model_router import ModelRouter

class ProductionState(TypedDict):
    run_id: str
    project_id: str
    raw_topic: str
    stage: str
    
    # Director Outputs
    evaluated_topic: Optional[Dict[str, Any]]
    script_package: Optional[Dict[str, Any]]
    facts_verified: bool
    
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
    
    # Approval Gates
    human_approved_script: bool
    human_approved_video: bool
    human_approved_packaging: bool

class ProductionWorkflowEngine:
    """LangGraph deterministic state machine orchestrating Director, Studio, and Growth agents with strict human approval gates."""

    def __init__(self, db: ProductionDatabase, router: ModelRouter):
        self.db = db
        self.router = router
        self.director = DirectorAgent(router, db)
        self.studio = StudioAgent(router, db)
        self.growth = GrowthAgent(router, db)
        self.graph = self._build_graph()

    def _node_research_and_facts(self, state: ProductionState) -> Dict[str, Any]:
        evaluated = self.director.evaluate_topic(state["raw_topic"])
        facts = self.director.verify_facts_and_physics(state["raw_topic"], [state["raw_topic"]])
        self.db.record_run(state["run_id"], state["project_id"], "research_and_facts")
        return {
            "stage": "research_and_facts",
            "evaluated_topic": evaluated,
            "facts_verified": facts.get("verified", False)
        }

    def _node_author_script(self, state: ProductionState) -> Dict[str, Any]:
        angle = state.get("evaluated_topic", {}).get("angle", "High Tension")
        script = self.director.draft_copyable_script(state["raw_topic"], angle)
        self.db.record_run(state["run_id"], state["project_id"], "script_authored", status="paused_approval")
        return {
            "stage": "script_authored",
            "script_package": script.model_dump()
        }

    def _node_voiceover_ingestion(self, state: ProductionState) -> Dict[str, Any]:
        """Pauses and awaits user voiceover audio file."""
        vo_ready = bool(state.get("voiceover_path"))
        return {
            "stage": "voiceover_ingested" if vo_ready else "awaiting_voiceover",
            "voiceover_approved": vo_ready
        }

    def _node_studio_build_and_sheet(self, state: ProductionState) -> Dict[str, Any]:
        self.studio.verify_assets_and_rigs()
        proj_path = f"projects/{state['project_id']}"
        sheet_res = self.studio.render_contact_sheet(proj_path)
        self.db.record_run(state["run_id"], state["project_id"], "contact_sheet_generated", status="paused_approval")
        return {
            "stage": "contact_sheet_generated",
            "contact_sheet_path": sheet_res["target"]
        }

    def _node_studio_full_render(self, state: ProductionState) -> Dict[str, Any]:
        proj_path = f"projects/{state['project_id']}"
        render_res = self.studio.render_full_video(proj_path)
        mix_res = self.studio.mix_audio(proj_path)
        thumb_res = self.studio.generate_master_thumbnail(
            video_path=mix_res["target_muxed_mp4"],
            scene_t=18.6,
            mascot_t=3.9,
            line1="THE SUN",
            line2="JUST DIED.",
            accent="#38bdf8",
            out_path=f"03_Content/Short_Form/Exported_Videos/{state['project_id']}/thumb_master_1080x1920.png"
        )
        self.db.record_run(state["run_id"], state["project_id"], "rendered_and_muxed")
        return {
            "stage": "rendered_and_muxed",
            "full_render_completed": True,
            "final_video_path": mix_res["target_muxed_mp4"],
            "thumbnail_path": thumb_res["thumbnail_path"]
        }

    def _node_growth_packaging(self, state: ProductionState) -> Dict[str, Any]:
        topic = state["raw_topic"]
        hook = state.get("script_package", {}).get("hook_line", "The Sun vanishes.")
        cta = state.get("script_package", {}).get("cta_line", "What do you do?")
        pkg = self.growth.generate_packaging(topic, hook, cta)
        self.db.record_run(state["run_id"], state["project_id"], "completed", status="completed")
        return {
            "stage": "completed",
            "packaging": pkg
        }

    # Gate Conditionals
    def _gate_script_approved(self, state: ProductionState) -> str:
        return "voiceover_ingestion" if state.get("human_approved_script") else "pause_for_script_approval"

    def _gate_voiceover_provided(self, state: ProductionState) -> str:
        return "studio_build_and_sheet" if state.get("voiceover_approved") else "pause_for_voiceover"

    def _gate_sheet_approved(self, state: ProductionState) -> str:
        return "studio_full_render" if state.get("contact_sheet_approved") else "pause_for_sheet_approval"

    def _gate_video_approved(self, state: ProductionState) -> str:
        return "growth_packaging" if state.get("human_approved_video") else "pause_for_video_approval"

    def _build_graph(self) -> Any:
        workflow = StateGraph(ProductionState)

        workflow.add_node("research_and_facts", self._node_research_and_facts)
        workflow.add_node("author_script", self._node_author_script)
        workflow.add_node("voiceover_ingestion", self._node_voiceover_ingestion)
        workflow.add_node("studio_build_and_sheet", self._node_studio_build_and_sheet)
        workflow.add_node("studio_full_render", self._node_studio_full_render)
        workflow.add_node("growth_packaging", self._node_growth_packaging)

        workflow.set_entry_point("research_and_facts")
        workflow.add_edge("research_and_facts", "author_script")

        # Routing with Approval Gates
        workflow.add_conditional_edges(
            "author_script",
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
        return workflow.compile()
