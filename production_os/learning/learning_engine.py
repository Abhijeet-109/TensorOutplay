from typing import Dict, Any, List, Optional
from production_os.db.database import ProductionDatabase

class LearningEngine:
    """Controlled Learning Engine for Tensor Outplay.
    Collects outcomes, audits recurring quality rules, and stages proposed improvements.
    
    SAFETY MANDATE:
    Never mutates core production code or rules autonomously without human approval.
    Proposals remain pending in SQLite until explicitly reviewed and approved.
    """

    def __init__(self, db: ProductionDatabase):
        self.db = db

    def propose_improvement(self, category: str, rule_name: str, proposed_change: str, evidence: str = "") -> int:
        """Stages an improvement proposal in SQLite for human review."""
        return self.db.add_learning_proposal(
            category=category,
            rule_name=rule_name,
            proposed_change=proposed_change,
            evidence=evidence
        )

    def review_proposal(self, proposal_id: int, decision: str) -> bool:
        """Applies human approval or rejection to a staged learning proposal.
        If approved, writes the new rule to the production_learnings table.
        """
        decision = decision.lower().strip()
        if decision not in ("approved", "rejected"):
            raise ValueError(f"Decision must be 'approved' or 'rejected', got '{decision}'")

        if decision == "approved":
            # Fetch the proposal to insert into production learnings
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

    def list_pending_proposals(self) -> List[Dict[str, Any]]:
        """Lists all learning proposals awaiting review."""
        return self.db.get_learning_proposals(status="pending")

    def get_active_rules(self) -> List[Dict[str, Any]]:
        """Returns all approved active production learnings from the database."""
        return self.db.get_learnings()
