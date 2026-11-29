"""
Defect Registry — Captures user-reported production defects, routes them to
responsible agents, and creates regression-test stubs.

Design principles:
- Every defect from user feedback is a durable engineering record.
- Each defect is assigned to a responsible agent/component.
- Corrective actions are versioned via LearningEngine.
- A regression_test_id is registered so the same bug cannot silently return.
"""

import uuid
import json
import datetime
from pathlib import Path
from typing import Dict, Any, List, Optional

# Agent responsibility map — which defect category routes to which agent
DEFECT_ROUTING = {
    "animation_quality":    ["animation_director", "scene_compiler", "studio"],
    "asset_quality":        ["assets_agent", "micro_detail"],
    "character_proportion": ["assets_agent", "micro_detail"],
    "audio_sync":           ["studio", "director"],
    "scene_static":         ["animation_director", "scene_compiler"],
    "wrong_asset":          ["assets_agent", "scene_compiler"],
    "storyboard_mismatch":  ["director", "scene_compiler"],
    "thumbnail_quality":    ["growth"],
    "report_missing":       ["growth", "supervisor"],
    "render_incomplete":    ["studio", "supervisor"],
    "supervisor_false_pass":["supervisor"],
    "pacing":               ["director", "animation_director"],
    "general":              ["director"],
}

class DefectRegistry:
    """Captures, routes, and persists user-reported production defects."""

    def __init__(self, db):
        self.db = db

    def capture(
        self,
        description: str,
        run_id: str = None,
        agent_id: str = None,
        category: str = "general",
        severity: str = "medium",
        evidence: List[Any] = None,
    ) -> Dict[str, Any]:
        """
        Capture a user-reported defect.
        Returns the defect record including routing info and defect_id.
        """
        defect_id = f"DEF-{uuid.uuid4().hex[:6].upper()}"
        affected = DEFECT_ROUTING.get(category, DEFECT_ROUTING["general"])
        if agent_id and agent_id not in affected:
            affected = [agent_id] + affected

        self.db.record_defect(
            defect_id=defect_id,
            description=description,
            run_id=run_id,
            agent_id=agent_id or affected[0],
            category=category,
            severity=severity,
            evidence=evidence or [],
            affected_components=affected,
        )

        return {
            "defect_id": defect_id,
            "category": category,
            "severity": severity,
            "affected_agents": affected,
            "status": "open",
            "description": description,
        }

    def resolve(
        self,
        defect_id: str,
        root_cause: str,
        resolution: str,
        regression_test_id: str = None,
    ):
        """Mark a defect resolved with root cause and regression test."""
        self.db.update_defect(
            defect_id,
            root_cause=root_cause,
            regression_test_id=regression_test_id,
            status="resolved",
            resolved_at=datetime.datetime.utcnow().isoformat(),
            resolution_version=resolution,
        )

    def get_open(self) -> List[Dict[str, Any]]:
        return self.db.get_open_defects()

    def route_to_agents(self, defect: Dict[str, Any]) -> Dict[str, List[str]]:
        """Return which agents need to be notified for this defect."""
        cat = defect.get("category", "general")
        return {
            "primary": DEFECT_ROUTING.get(cat, ["director"])[0:1],
            "secondary": DEFECT_ROUTING.get(cat, ["director"])[1:],
        }
