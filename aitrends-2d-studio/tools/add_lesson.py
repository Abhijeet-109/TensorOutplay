#!/usr/bin/env python3
"""
add_lesson.py - turn a mistake the owner reported into an AUTOMATIC check, so it can never happen again.

When the owner points out a mistake that is visible in code, DO THIS (it takes seconds):
    python tools/add_lesson.py --id expr-object --severity error \
        --pattern "expr\\s*:\\s*EXPR\\." --message "pass expr as a string key" \
        --reason "owner: MC looked like a bowling ball (Sun video, 2026-11-29)" --test projects/sun-disappears-5s

--test <project or file> proves the new rule really catches the bad code (it must print >=1 match on the old code).
If the mistake is NOT detectable in code (taste, composition), add it as a line to .agents/rules/01_REVIEW_CHECKLIST.md instead.
"""
import argparse, glob, json, os, re, sys, time

ap = argparse.ArgumentParser()
ap.add_argument("--id", required=True)
ap.add_argument("--pattern", required=True)
ap.add_argument("--message", required=True)
ap.add_argument("--reason", required=True)
ap.add_argument("--severity", default="error", choices=["error", "warn"])
ap.add_argument("--test", help="project folder or file to prove the rule catches the old mistake")
a = ap.parse_args()
try:
    rx = re.compile(a.pattern)
except re.error as e:
    print("bad regex:", e); sys.exit(1)
path = os.path.join(os.path.dirname(__file__), "lessons.json")
data = json.load(open(path)) if os.path.exists(path) else []
if any(x["id"] == a.id for x in data):
    print("lesson id already exists:", a.id); sys.exit(1)
if a.test:
    files = glob.glob(os.path.join(a.test, "**", "*.js"), recursive=True) if os.path.isdir(a.test) else [a.test]
    hits = sum(len(rx.findall(open(f, encoding="utf8", errors="ignore").read())) for f in files)
    print(f"proof: pattern matches {hits} place(s) in {a.test}")
    if hits == 0:
        print("The rule does not catch the reported mistake. Fix the pattern; lesson NOT saved."); sys.exit(1)
data.append({"id": a.id, "pattern": a.pattern, "message": a.message, "severity": a.severity,
             "reason": a.reason, "added": time.strftime("%Y-%m-%d")})
json.dump(data, open(path, "w"), indent=2)
print("lesson saved:", a.id, "(lint_project.py now enforces it on every project)")
try:
    from sync_lessons_db import sync
    sync()
except Exception as e:
    print("warn: sqlite mirror failed:", e)
