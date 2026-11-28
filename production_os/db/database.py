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
                prompt_tokens INTEGER DEFAULT 0,
                completion_tokens INTEGER DEFAULT 0,
                total_tokens INTEGER DEFAULT 0,
                estimated_cost_usd REAL DEFAULT 0.0,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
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
            """)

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
        with self.get_connection() as conn:
            conn.execute(
                """INSERT INTO api_usage (run_id, task_name, provider, model, prompt_tokens, completion_tokens, total_tokens, estimated_cost_usd)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                (run_id, task, provider, model, prompt_tok, comp_tok, prompt_tok + comp_tok, cost_usd)
            )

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
                "SELECT SUM(total_tokens) as total_tokens, SUM(estimated_cost_usd) as total_cost FROM api_usage WHERE run_id = ?",
                (run_id,)
            ).fetchone()
            return {
                "total_tokens": row["total_tokens"] or 0,
                "total_cost_usd": round(row["total_cost"] or 0.0, 5)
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
