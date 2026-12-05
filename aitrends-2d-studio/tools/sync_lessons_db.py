#!/usr/bin/env python3
"""sync_lessons_db.py - mirrors tools/lessons.json into production_os/db/production.db (SQLite)."""
import json, os, sqlite3

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.dirname(os.path.dirname(TOOLS_DIR))
LESSONS_JSON = os.path.join(TOOLS_DIR, "lessons.json")
DB_PATH = os.path.join(REPO_ROOT, "production_os", "db", "production.db")

def sync():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS lessons (
            id TEXT PRIMARY KEY,
            pattern TEXT NOT NULL,
            message TEXT NOT NULL,
            severity TEXT NOT NULL,
            reason TEXT,
            added TEXT
        )
    """)
    before = conn.execute("SELECT COUNT(*) FROM lessons").fetchone()[0]
    lessons = json.load(open(LESSONS_JSON, encoding="utf8")) if os.path.exists(LESSONS_JSON) else []
    for L in lessons:
        conn.execute(
            "INSERT OR REPLACE INTO lessons (id, pattern, message, severity, reason, added) VALUES (?, ?, ?, ?, ?, ?)",
            (L.get("id"), L.get("pattern", ""), L.get("message", ""), L.get("severity", "ERROR"), L.get("reason", ""), L.get("added", ""))
        )
    conn.commit()
    after = conn.execute("SELECT COUNT(*) FROM lessons").fetchone()[0]
    conn.close()
    print(f"SQLite lessons mirror ({DB_PATH}): rows before={before}, rows after={after}")
    return before, after

if __name__ == "__main__":
    sync()
