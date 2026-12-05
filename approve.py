#!/usr/bin/env python3
"""
approve.py - HUMAN ONLY. Refuses to run unless attached to an interactive terminal (an agent's piped/background shell fails).
The approval stores a hash of the exact files you reviewed; changing them afterwards invalidates it.
    python approve.py <slug> script | assets | sheet
"""
import hashlib, json, os, sys, time, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pipeline import sha, files, HASH_SETS, ROOT

def main():
    if len(sys.argv) != 3 or sys.argv[2] not in HASH_SETS: print(__doc__); sys.exit(2)
    if not (sys.stdin.isatty() and sys.stdout.isatty()):
        print("REFUSED: approvals need a human at a real terminal. Agents cannot approve."); sys.exit(3)
    slug, kind = sys.argv[1], sys.argv[2]; proj = os.path.join(os.environ.get("PROJECTS_ROOT", ROOT), slug)
    if input(f"Type '{slug}' to approve {kind}: ").strip() != slug: print("Not confirmed."); sys.exit(1)
    f = os.path.join(proj, "approvals.json"); d = json.load(open(f)) if os.path.exists(f) else {}
    d[kind] = {"hash": sha(files(proj, HASH_SETS[kind])), "at": time.strftime("%Y-%m-%d %H:%M")}
    json.dump(d, open(f, "w"), indent=2); print("Saved", f)

if __name__ == "__main__": main()
