import sqlite3
from pathlib import Path
from typing import Optional, Dict, Any, List
import json
from production_os.config.env import settings

class ProductionDatabase:
    """Persistent SQLite ledger for Stick Man Story Generation projects, runs, checkpoints, and costs."""

    def __init__(self, db_path: Optional[Path] = None):
        self.db_path = Path(db_path) if db_path else settings.db_path
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_schema()

    def get_connection(self) -> sqlite3.Connection:
        conn = sqlite3.connect(str(self.db_path), timeout=30.0)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA journal_mode = WAL;")
        conn.execute("PRAGMA foreign_keys = ON;")
        return conn

    def _init_schema(self):
        with self.get_connection() as conn:
            conn.executescript("""
            CREATE TABLE IF NOT EXISTS projects (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                type TEXT NOT NULL CHECK(type IN ('short', 'longform')),
                status TEXT NOT NULL DEFAULT 'draft',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                metadata_json TEXT DEFAULT '{}'
            );

            CREATE TABLE IF NOT EXISTS runs (
                run_id TEXT PRIMARY KEY,
                project_id TEXT NOT NULL,
                current_stage TEXT NOT NULL,
                status TEXT NOT NULL CHECK(status IN ('in_progress', 'paused_approval', 'completed', 'failed')),
                voiceover_source TEXT,
                fps INTEGER DEFAULT 30,
                duration_sec REAL,
                total_frames INTEGER,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (project_id) REFERENCES projects(id)
            );

            CREATE TABLE IF NOT EXISTS approvals (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                run_id TEXT NOT NULL,
                gate_name TEXT NOT NULL,
                status TEXT NOT NULL CHECK(status IN ('pending', 'approved', 'rejected')),
                user_feedback TEXT,
                reviewed_at TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (run_id) REFERENCES runs(run_id)
            );

            CREATE TABLE IF NOT EXISTS api_usage (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                run_id TEXT,
                task_name TEXT NOT NULL,
                provider TEXT NOT NULL,
                model TEXT NOT NULL,
                prompt_tokens INTEGER,
                completion_tokens INTEGER,
                total_tokens INTEGER,
                cached_tokens INTEGER,
                estimated_cost_usd REAL,
                cost_is_estimate INTEGER DEFAULT 0,
                usage_data_available INTEGER DEFAULT 0,
                request_duration_ms INTEGER DEFAULT 0,
                success INTEGER DEFAULT 1,
                retry_count INTEGER DEFAULT 0,
                is_live_call INTEGER DEFAULT 1,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS active_runs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                run_id TEXT NOT NULL UNIQUE,
                project_id TEXT NOT NULL,
                started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                locked INTEGER DEFAULT 1
            );

            CREATE TABLE IF NOT EXISTS production_learnings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                category TEXT NOT NULL,
                rule_name TEXT NOT NULL UNIQUE,
                description TEXT NOT NULL,
                fix_action TEXT NOT NULL,
                severity TEXT NOT NULL CHECK(severity IN ('critical', 'major', 'minor')),
                added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS assets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_id TEXT NOT NULL,
                asset_type TEXT NOT NULL,
                file_path TEXT NOT NULL,
                sha256 TEXT,
                metadata_json TEXT DEFAULT '{}',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (project_id) REFERENCES projects(id)
            );

            CREATE TABLE IF NOT EXISTS storyboards (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                run_id TEXT NOT NULL,
                content_json TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (run_id) REFERENCES runs(run_id)
            );

            CREATE TABLE IF NOT EXISTS execution_records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                run_id TEXT,
                stage TEXT NOT NULL,
                command TEXT NOT NULL,
                exit_code INTEGER NOT NULL,
                duration_ms INTEGER DEFAULT 0,
                stdout_summary TEXT DEFAULT '',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS analytics_snapshots (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_id TEXT NOT NULL,
                platform TEXT NOT NULL,
                snapshot_json TEXT NOT NULL,
                captured_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (project_id) REFERENCES projects(id)
            );

            CREATE TABLE IF NOT EXISTS learning_proposals (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                category TEXT NOT NULL,
                rule_name TEXT NOT NULL UNIQUE,
                proposed_change TEXT NOT NULL,
                evidence TEXT DEFAULT '',
                status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS skill_versions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                skill_name TEXT NOT NULL,
                version INTEGER NOT NULL,
                agent_domain TEXT NOT NULL,
                content_markdown TEXT NOT NULL,
                change_reason TEXT NOT NULL,
                evidence_json TEXT DEFAULT '{}',
                status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'superseded', 'rolled_back')),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS session_handoffs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_id TEXT NOT NULL,
                run_id TEXT,
                current_stage TEXT NOT NULL,
                state_json TEXT NOT NULL,
                pending_actions_json TEXT DEFAULT '[]',
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS run_artifacts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                run_id TEXT NOT NULL,
                artifact_type TEXT NOT NULL,
                artifact_path TEXT NOT NULL,
                file_hash TEXT,
                file_size_bytes INTEGER,
                registered_at TEXT DEFAULT (datetime('now')),
                metadata TEXT
            );

            CREATE TABLE IF NOT EXISTS defects (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                defect_id TEXT UNIQUE NOT NULL,
                run_id TEXT,
                agent_id TEXT,
                category TEXT,
                description TEXT NOT NULL,
                evidence TEXT,
                root_cause TEXT,
                severity TEXT DEFAULT 'medium',
                affected_components TEXT,
                regression_test_id TEXT,
                status TEXT DEFAULT 'open',
                resolution_version TEXT,
                reported_at TEXT DEFAULT (datetime('now')),
                resolved_at TEXT
            );

            CREATE TABLE IF NOT EXISTS training_videos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                training_id TEXT UNIQUE NOT NULL,
                source_path TEXT NOT NULL,
                file_hash TEXT,
                analysis_status TEXT DEFAULT 'pending',
                analysis_version INTEGER DEFAULT 0,
                frame_count INTEGER,
                duration_sec REAL,
                knowledge_json TEXT,
                recommended_agents TEXT,
                registered_at TEXT DEFAULT (datetime('now')),
                analyzed_at TEXT
            );
            """)

            # Safe automated schema migration for pre-existing databases
            self._migrate_columns(conn)

    def _migrate_columns(self, conn: sqlite3.Connection):
        """Inspects existing tables and safely adds any newly introduced columns without data loss."""
        # Migrate api_usage table
        cur = conn.execute("PRAGMA table_info(api_usage);")
        existing_cols = {row[1] for row in cur.fetchall()}
        api_usage_needed = {
            "prompt_tokens": "INTEGER",
            "completion_tokens": "INTEGER",
            "total_tokens": "INTEGER",
            "cached_tokens": "INTEGER",
            "estimated_cost_usd": "REAL",
            "cost_is_estimate": "INTEGER DEFAULT 0",
            "usage_data_available": "INTEGER DEFAULT 0",
            "request_duration_ms": "INTEGER DEFAULT 0",
            "success": "INTEGER DEFAULT 1",
            "retry_count": "INTEGER DEFAULT 0",
            "is_live_call": "INTEGER DEFAULT 1"
        }
        for col_name, col_type in api_usage_needed.items():
            if col_name not in existing_cols:
                conn.execute(f"ALTER TABLE api_usage ADD COLUMN {col_name} {col_type};")

        # Migrate projects table
        cur = conn.execute("PRAGMA table_info(projects);")
        proj_cols = {row[1] for row in cur.fetchall()}
        if "metadata_json" not in proj_cols:
            conn.execute("ALTER TABLE projects ADD COLUMN metadata_json TEXT DEFAULT '{}';")

        conn.commit()

    def record_project(self, project_id: str, title: str, ptype: str, metadata: Dict[str, Any] = None):
        with self.get_connection() as conn:
            conn.execute(
                """INSERT INTO projects (id, title, type, status, metadata_json, updated_at)
                   VALUES (?, ?, ?, 'active', ?, CURRENT_TIMESTAMP)
                   ON CONFLICT(id) DO UPDATE SET title=excluded.title, updated_at=CURRENT_TIMESTAMP, metadata_json=excluded.metadata_json""",
                (project_id, title, ptype, json.dumps(metadata or {}))
            )

    def record_run(self, run_id: str, project_id: str, stage: str, status: str = 'in_progress'):
        with self.get_connection() as conn:
            conn.execute(
                """INSERT OR IGNORE INTO projects (id, title, type, status)
                   VALUES (?, ?, 'short', 'active')""",
                (project_id, project_id)
            )
            conn.execute(
                """INSERT INTO runs (run_id, project_id, current_stage, status, updated_at)
                   VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
                   ON CONFLICT(run_id) DO UPDATE SET current_stage=excluded.current_stage, status=excluded.status, updated_at=CURRENT_TIMESTAMP""",
                (run_id, project_id, stage, status)
            )

    def log_api_usage(self, run_id: str, task: str, provider: str, model: str, prompt_tok: int, comp_tok: int, cost_usd: float):
        """Legacy compatibility wrapper — calls log_api_usage_full."""
        self.log_api_usage_full(
            run_id=run_id, task=task, provider=provider, model=model,
            prompt_tokens=prompt_tok, completion_tokens=comp_tok,
            total_tokens=(prompt_tok or 0) + (comp_tok or 0),
            cached_tokens=None, cost_usd=cost_usd, cost_is_estimate=True,
            request_duration_ms=0, success=True, retry_count=0, is_live_call=True
        )

    def log_api_usage_full(self, run_id: str, task: str, provider: str, model: str,
                            prompt_tokens, completion_tokens, total_tokens,
                            cached_tokens=None, cost_usd=None, cost_is_estimate=False,
                            request_duration_ms=0, success=True, retry_count=0, is_live_call=True):
        """Full usage ledger entry. Records None for unavailable data — never silently reports zero."""
        with self.get_connection() as conn:
            conn.execute(
                """INSERT INTO api_usage (
                    run_id, task_name, provider, model,
                    prompt_tokens, completion_tokens, total_tokens, cached_tokens,
                    estimated_cost_usd, cost_is_estimate, usage_data_available,
                    request_duration_ms, success, retry_count, is_live_call
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    run_id, task, provider, model,
                    prompt_tokens, completion_tokens, total_tokens, cached_tokens,
                    cost_usd, 1 if cost_is_estimate else 0,
                    1 if (prompt_tokens is not None) else 0,
                    request_duration_ms, 1 if success else 0,
                    retry_count, 1 if is_live_call else 0,
                )
            )

    def acquire_run_lock(self, run_id: str, project_id: str) -> bool:
        """Acquires an active-run lock. Returns False if another run is already active."""
        with self.get_connection() as conn:
            existing = conn.execute("SELECT run_id FROM active_runs WHERE locked = 1").fetchone()
            if existing and existing["run_id"] != run_id:
                return False
            conn.execute(
                "INSERT OR REPLACE INTO active_runs (run_id, project_id, locked) VALUES (?, ?, 1)",
                (run_id, project_id)
            )
        return True

    def release_run_lock(self, run_id: str):
        """Releases the active-run lock when a production completes."""
        with self.get_connection() as conn:
            conn.execute("UPDATE active_runs SET locked = 0 WHERE run_id = ?", (run_id,))

    def is_run_active(self, run_id: str) -> bool:
        """Returns True if the given run holds the active lock."""
        with self.get_connection() as conn:
            row = conn.execute("SELECT locked FROM active_runs WHERE run_id = ?", (run_id,)).fetchone()
            return bool(row and row["locked"])

    def record_learning(self, category: str, rule: str, desc: str, fix: str, severity: str = 'critical'):
        with self.get_connection() as conn:
            conn.execute(
                """INSERT INTO production_learnings (category, rule_name, description, fix_action, severity)
                   VALUES (?, ?, ?, ?, ?)
                   ON CONFLICT(rule_name) DO UPDATE SET description=excluded.description, fix_action=excluded.fix_action""",
                (category, rule, desc, fix, severity)
            )

    def get_learnings(self) -> List[Dict[str, Any]]:
        with self.get_connection() as conn:
            rows = conn.execute("SELECT * FROM production_learnings ORDER BY severity, id DESC").fetchall()
            return [dict(r) for r in rows]

    def get_run_costs(self, run_id: str) -> Dict[str, Any]:
        with self.get_connection() as conn:
            row = conn.execute(
                """SELECT
                    SUM(total_tokens) as total_tokens,
                    SUM(estimated_cost_usd) as total_cost,
                    SUM(CASE WHEN is_live_call=1 AND success=1 THEN 1 ELSE 0 END) as live_calls,
                    SUM(CASE WHEN success=0 THEN 1 ELSE 0 END) as failed_calls
                   FROM api_usage WHERE run_id = ?""",
                (run_id,)
            ).fetchone()
            if not row or row["total_tokens"] is None:
                return {"total_tokens": 0, "total_cost_usd": 0.0, "live_calls": 0, "note": "No usage recorded for this run."}
            return {
                "total_tokens": row["total_tokens"] or 0,
                "total_cost_usd": round(row["total_cost"] or 0.0, 6),
                "live_calls": row["live_calls"] or 0,
                "failed_calls": row["failed_calls"] or 0,
                "note": "Estimated costs where pricing data is available.",
            }

    def record_storyboard(self, run_id: str, content: Dict[str, Any]):
        with self.get_connection() as conn:
            conn.execute(
                """INSERT INTO storyboards (run_id, content_json) VALUES (?, ?)""",
                (run_id, json.dumps(content))
            )

    def get_storyboard(self, run_id: str) -> Optional[Dict[str, Any]]:
        with self.get_connection() as conn:
            row = conn.execute(
                "SELECT content_json FROM storyboards WHERE run_id = ? ORDER BY id DESC LIMIT 1",
                (run_id,)
            ).fetchone()
            if row and row["content_json"]:
                return json.loads(row["content_json"])
            return None

    def record_execution(self, run_id: Optional[str], stage: str, command: str, exit_code: int, duration_ms: int = 0, stdout_summary: str = ""):
        with self.get_connection() as conn:
            conn.execute(
                """INSERT INTO execution_records (run_id, stage, command, exit_code, duration_ms, stdout_summary)
                   VALUES (?, ?, ?, ?, ?, ?)""",
                (run_id, stage, command, exit_code, duration_ms, stdout_summary[:1000])
            )

    def save_analytics_snapshot(self, project_id: str, platform: str, snapshot: Dict[str, Any]):
        with self.get_connection() as conn:
            conn.execute(
                """INSERT INTO analytics_snapshots (project_id, platform, snapshot_json)
                   VALUES (?, ?, ?)""",
                (project_id, platform, json.dumps(snapshot))
            )

    def add_learning_proposal(self, category: str, rule_name: str, proposed_change: str, evidence: str = "") -> int:
        with self.get_connection() as conn:
            conn.execute(
                """INSERT INTO learning_proposals (category, rule_name, proposed_change, evidence, status)
                   VALUES (?, ?, ?, ?, 'pending')
                   ON CONFLICT(rule_name) DO UPDATE SET proposed_change=excluded.proposed_change, evidence=excluded.evidence, status='pending'""",
                (category, rule_name, proposed_change, evidence)
            )
            row = conn.execute("SELECT id FROM learning_proposals WHERE rule_name = ?", (rule_name,)).fetchone()
            return row["id"] if row else 0

    def get_learning_proposals(self, status: str = "pending") -> List[Dict[str, Any]]:
        with self.get_connection() as conn:
            rows = conn.execute(
                "SELECT * FROM learning_proposals WHERE status = ? ORDER BY id DESC",
                (status,)
            ).fetchall()
            return [dict(r) for r in rows]

    def update_learning_proposal_status(self, proposal_id: int, status: str) -> bool:
        if status not in ("pending", "approved", "rejected"):
            raise ValueError(f"Invalid status: {status}")
        with self.get_connection() as conn:
            cur = conn.execute(
                "UPDATE learning_proposals SET status = ? WHERE id = ?",
                (status, proposal_id)
            )
            return cur.rowcount > 0

    # ------------------------------------------------------------------
    # Skill Versioning & Rollback Management
    # ------------------------------------------------------------------
    def record_skill_version(self, skill_name: str, agent_domain: str, content_markdown: str,
                             change_reason: str, evidence: Dict[str, Any] = None) -> int:
        """Records a new immutable version of an agent skill and marks previous versions superseded."""
        with self.get_connection() as conn:
            row = conn.execute(
                "SELECT COALESCE(MAX(version), 0) + 1 as next_ver FROM skill_versions WHERE skill_name = ?",
                (skill_name,)
            ).fetchone()
            next_version = row["next_ver"]

            conn.execute(
                "UPDATE skill_versions SET status = 'superseded' WHERE skill_name = ? AND status = 'active'",
                (skill_name,)
            )
            conn.execute(
                """INSERT INTO skill_versions (skill_name, version, agent_domain, content_markdown, change_reason, evidence_json, status)
                   VALUES (?, ?, ?, ?, ?, ?, 'active')""",
                (skill_name, next_version, agent_domain, content_markdown, change_reason, json.dumps(evidence or {}))
            )
            return next_version

    def get_active_skill_version(self, skill_name: str) -> Optional[Dict[str, Any]]:
        """Retrieves current active version of a skill."""
        with self.get_connection() as conn:
            row = conn.execute(
                "SELECT * FROM skill_versions WHERE skill_name = ? AND status = 'active' ORDER BY version DESC LIMIT 1",
                (skill_name,)
            ).fetchone()
            return dict(row) if row else None

    def list_skill_versions(self, skill_name: str) -> List[Dict[str, Any]]:
        """Returns version audit history for a skill."""
        with self.get_connection() as conn:
            rows = conn.execute(
                "SELECT * FROM skill_versions WHERE skill_name = ? ORDER BY version DESC",
                (skill_name,)
            ).fetchall()
            return [dict(r) for r in rows]

    def rollback_skill_version(self, skill_name: str, target_version: int) -> bool:
        """Rolls back a skill to a previous version, recording the action."""
        with self.get_connection() as conn:
            target = conn.execute(
                "SELECT * FROM skill_versions WHERE skill_name = ? AND version = ?",
                (skill_name, target_version)
            ).fetchone()
            if not target:
                return False

            conn.execute(
                "UPDATE skill_versions SET status = 'superseded' WHERE skill_name = ? AND status = 'active'",
                (skill_name,)
            )
            # Create a new version that restores target content
            row = conn.execute(
                "SELECT COALESCE(MAX(version), 0) + 1 as next_ver FROM skill_versions WHERE skill_name = ?",
                (skill_name,)
            ).fetchone()
            next_v = row["next_ver"]

            conn.execute(
                """INSERT INTO skill_versions (skill_name, version, agent_domain, content_markdown, change_reason, evidence_json, status)
                   VALUES (?, ?, ?, ?, ?, ?, 'active')""",
                (skill_name, next_v, target["agent_domain"], target["content_markdown"],
                 f"Rollback to version {target_version}", json.dumps({"rolled_back_from": target_version}))
            )
            return True

    # ------------------------------------------------------------------
    # Durable Session Handoff & State Persistence
    # ------------------------------------------------------------------
    def save_session_handoff(self, project_id: str, run_id: str, current_stage: str, state: Dict[str, Any], pending_actions: List[str] = None):
        """Persists authoritative production state to SQLite for fresh-session recovery."""
        with self.get_connection() as conn:
            conn.execute(
                """INSERT INTO session_handoffs (project_id, run_id, current_stage, state_json, pending_actions_json, updated_at)
                   VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)""",
                (project_id, run_id, current_stage, json.dumps(state, default=str), json.dumps(pending_actions or []))
            )

    def get_latest_session_handoff(self, project_id: str = None) -> Optional[Dict[str, Any]]:
        """Recovers the most recent authoritative production session."""
        with self.get_connection() as conn:
            if project_id:
                row = conn.execute(
                    "SELECT * FROM session_handoffs WHERE project_id = ? ORDER BY id DESC LIMIT 1",
                    (project_id,)
                ).fetchone()
            else:
                row = conn.execute(
                    "SELECT * FROM session_handoffs ORDER BY id DESC LIMIT 1"
                ).fetchone()

            if not row:
                return None
            data = dict(row)
            data["state"] = json.loads(data["state_json"])
            data["pending_actions"] = json.loads(data["pending_actions_json"])
            return data


    # ── Run Artifact Registry ──────────────────────────────────────────────
    def register_artifact(self, run_id: str, artifact_type: str, artifact_path: str,
                          file_hash: str = None, file_size: int = None, metadata: dict = None):
        """Register a production artifact against a run_id for provenance tracking."""
        import hashlib
        p = Path(artifact_path)
        if file_hash is None and p.exists():
            try:
                file_hash = hashlib.md5(p.read_bytes()).hexdigest()
            except Exception:
                file_hash = None
        if file_size is None and p.exists():
            try:
                file_size = p.stat().st_size
            except Exception:
                file_size = None
        with self.get_connection() as conn:
            conn.execute(
                "INSERT OR REPLACE INTO run_artifacts (run_id, artifact_type, artifact_path, file_hash, file_size_bytes, metadata) VALUES (?,?,?,?,?,?)",
                (run_id, artifact_type, str(artifact_path), file_hash, file_size,
                 json.dumps(metadata or {}))
            )

    def get_artifacts_for_run(self, run_id: str):
        with self.get_connection() as conn:
            cur = conn.execute(
                "SELECT * FROM run_artifacts WHERE run_id=? ORDER BY registered_at", (run_id,))
            cols = [d[0] for d in cur.description]
            return [dict(zip(cols, row)) for row in cur.fetchall()]

    def is_artifact_from_run(self, artifact_path: str, run_id: str) -> bool:
        """Returns True only if this artifact path is registered to this run_id."""
        with self.get_connection() as conn:
            cur = conn.execute(
                "SELECT COUNT(*) FROM run_artifacts WHERE run_id=? AND artifact_path=?",
                (run_id, str(artifact_path))
            )
            return cur.fetchone()[0] > 0

    # ── Defect Registry ────────────────────────────────────────────────────
    def record_defect(self, defect_id: str, description: str, run_id: str = None,
                      agent_id: str = None, category: str = "general",
                      severity: str = "medium", evidence: list = None,
                      affected_components: list = None) -> str:
        import uuid
        if not defect_id:
            defect_id = f"DEF-{uuid.uuid4().hex[:6].upper()}"
        with self.get_connection() as conn:
            conn.execute(
                """INSERT OR IGNORE INTO defects
                   (defect_id, run_id, agent_id, category, description, severity, evidence, affected_components)
                   VALUES (?,?,?,?,?,?,?,?)""",
                (defect_id, run_id, agent_id, category, description, severity,
                 json.dumps(evidence or []), json.dumps(affected_components or []))
            )
        return defect_id

    def update_defect(self, defect_id: str, **kwargs):
        allowed = {"root_cause", "regression_test_id", "status", "resolution_version", "resolved_at"}
        updates = {k: v for k, v in kwargs.items() if k in allowed}
        if not updates:
            return
        set_clause = ", ".join(f"{k}=?" for k in updates)
        vals = list(updates.values()) + [defect_id]
        with self.get_connection() as conn:
            conn.execute(f"UPDATE defects SET {set_clause} WHERE defect_id=?", vals)

    def get_open_defects(self):
        with self.get_connection() as conn:
            cur = conn.execute("SELECT * FROM defects WHERE status='open' ORDER BY reported_at DESC")
            cols = [d[0] for d in cur.description]
            return [dict(zip(cols, row)) for row in cur.fetchall()]

    # ── Training Video Registry ────────────────────────────────────────────
    def register_training_video(self, training_id: str, source_path: str, file_hash: str = None) -> bool:
        """Register a training video. Returns True if new, False if already exists."""
        with self.get_connection() as conn:
            existing = conn.execute(
                "SELECT id FROM training_videos WHERE training_id=?", (training_id,)).fetchone()
            if existing:
                return False
            conn.execute(
                "INSERT INTO training_videos (training_id, source_path, file_hash) VALUES (?,?,?)",
                (training_id, str(source_path), file_hash)
            )
        return True

    def update_training_analysis(self, training_id: str, analysis_status: str,
                                  knowledge_json: dict = None, recommended_agents: list = None,
                                  frame_count: int = None, duration_sec: float = None):
        import datetime
        with self.get_connection() as conn:
            conn.execute(
                """UPDATE training_videos SET
                   analysis_status=?, knowledge_json=?, recommended_agents=?,
                   frame_count=?, duration_sec=?, analyzed_at=?, analysis_version=analysis_version+1
                   WHERE training_id=?""",
                (analysis_status, json.dumps(knowledge_json or {}),
                 json.dumps(recommended_agents or []),
                 frame_count, duration_sec,
                 datetime.datetime.utcnow().isoformat(), training_id)
            )

    def get_training_video(self, training_id: str):
        with self.get_connection() as conn:
            cur = conn.execute("SELECT * FROM training_videos WHERE training_id=?", (training_id,))
            row = cur.fetchone()
            if not row:
                return None
            cols = [d[0] for d in cur.description]
            return dict(zip(cols, row))
