"""
Learning Engine & Skill Evolution Manager — Autonomous insight extraction,
domain-routed skill versioning, and rollback safety for Tensor Outplay.

Extracts transferable patterns from:
- Live YouTube 28-day analytics (average view duration, CTR, retention)
- Real production retrospective telemetry
Routes insights to specific specialist agents:
- director: hooks, narrative pacing, expectation flips
- animation_director: motion density, camera rigs, cut frequency
- micro_detail: anatomical SOBOTTA layers, lighting rim
- growth: platform divergent packaging, zero-box CTAs
- studio: render efficiency, audio loudness (-14 LUFS)
"""

import json
from pathlib import Path
from typing import Dict, Any, List, Optional
from production_os.db.database import ProductionDatabase

class LearningEngine:
    """Operational feedback loop with agent domain routing, immutable versioning, and rollback capability."""

    DOMAIN_MAPPING = {
        "director": [".agents/skills/viral-script-architect/SKILL.md", ".agents/skills/hook-director/SKILL.md"],
        "animation_director": [".agents/skills/cut-the-curve/SKILL.md", ".agents/skills/motion-doctrine/SKILL.md"],
        "micro_detail": [".agents/skills/tensor-outplay-micro-detail/SKILL.md"],
        "growth": [".agents/skills/tensor-outplay-packaging/SKILL.md"],
        "studio": [".agents/plugins/tensor-longform-studio/skills/longform-render-and-qc/SKILL.md"]
    }

    def __init__(self, db: ProductionDatabase, workspace_root: Optional[Path] = None):
        self.db = db
        self.workspace_root = Path(workspace_root) if workspace_root else Path(__file__).resolve().parent.parent.parent

    def analyze_analytics_for_learnings(self, yt_telemetry: Dict[str, Any], ig_telemetry: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """
        Derives operational insights from real telemetry (never fabricated).
        Distinguishes proven correlation from raw numbers.
        """
        proposals = []
        if not yt_telemetry or not isinstance(yt_telemetry, dict):
            return proposals

        summary = yt_telemetry.get("analytics_28d_summary") or {}
        top_videos = yt_telemetry.get("analytics_28d_top_10") or yt_telemetry.get("top_videos") or []

        avd = summary.get("average_view_duration_sec")
        if avd and avd > 35.0:
            proposals.append({
                "agent_domain": "director",
                "category": "scriptwriting",
                "rule_name": "HIGH_AVD_QUESTION_LOCK",
                "proposed_change": "Maintain high-tension Question-Lock ending without premature resolution, sustaining >35s retention.",
                "evidence": f"Recorded 28-day average view duration: {avd:.1f}s."
            })

        if top_videos:
            best_vid = top_videos[0]
            views = best_vid.get("views", 0)
            title = best_vid.get("title", "")
            if "what if" in title.lower() and views > 1000:
                proposals.append({
                    "agent_domain": "growth",
                    "category": "packaging",
                    "rule_name": "FRONTLOAD_THREAT_HOOK_TITLE",
                    "proposed_change": "Front-load visceral physical consequences in YouTube title before 50 character mobile cutoff.",
                    "evidence": f"Top recorded video '{title}' achieved {views:,} views."
                })

        return proposals

    def stage_domain_proposal(self, agent_domain: str, category: str, rule_name: str, proposed_change: str, evidence: str = "") -> int:
        """Stages an improvement proposal routed strictly to an agent domain."""
        return self.db.add_learning_proposal(
            category=f"{agent_domain}:{category}",
            rule_name=rule_name,
            proposed_change=proposed_change,
            evidence=evidence
        )

    def evolve_skill(self, skill_name: str, agent_domain: str, updated_content: str, change_reason: str, evidence: Dict[str, Any] = None) -> int:
        """
        Evolves an agent's skill markdown file, recording an immutable version in SQLite first.
        Provides zero-loss auditability and immediate rollback capability.
        """
        version = self.db.record_skill_version(
            skill_name=skill_name,
            agent_domain=agent_domain,
            content_markdown=updated_content,
            change_reason=change_reason,
            evidence=evidence
        )

        # Write to physical canonical skill file if it exists in workspace
        target_path = self.workspace_root / f".agents/skills/{skill_name}/SKILL.md"
        if target_path.parent.exists():
            target_path.write_text(updated_content, encoding="utf-8")

        return version

    def rollback_skill(self, skill_name: str, target_version: int) -> bool:
        """Rolls back an agent skill to an earlier version in both SQLite and filesystem."""
        ok = self.db.rollback_skill_version(skill_name, target_version)
        if ok:
            active = self.db.get_active_skill_version(skill_name)
            if active:
                target_path = self.workspace_root / f".agents/skills/{skill_name}/SKILL.md"
                if target_path.parent.exists():
                    target_path.write_text(active["content_markdown"], encoding="utf-8")
        return ok

    def list_pending_proposals(self) -> List[Dict[str, Any]]:
        return self.db.get_learning_proposals(status="pending")

    def review_proposal(self, proposal_id: int, decision: str) -> bool:
        """Human approval or rejection of a staged learning proposal."""
        decision = decision.lower().strip()
        if decision not in ("approved", "rejected"):
            raise ValueError(f"Decision must be 'approved' or 'rejected', got '{decision}'")

        if decision == "approved":
            proposals = self.db.get_learning_proposals(status="pending")
            target = next((p for p in proposals if p["id"] == proposal_id), None)
            if target:
                self.db.record_learning(
                    category=target["category"],
                    rule=target["rule_name"],
                    desc=target["proposed_change"],
                    fix=target["proposed_change"],
                    severity="major"
                )

        return self.db.update_learning_proposal_status(proposal_id, decision)

    def propose_improvement(self, category: str, rule_name: str, proposed_change: str, evidence: str = "") -> int:
        """Legacy backwards-compatible alias for stage_domain_proposal."""
        domain = category if category in self.DOMAIN_MAPPING else "director"
        return self.stage_domain_proposal(
            agent_domain=domain,
            category=category,
            rule_name=rule_name,
            proposed_change=proposed_change,
            evidence=evidence
        )

    def get_active_rules(self) -> List[Dict[str, Any]]:
        return self.db.get_learnings()
