#!/usr/bin/env python3
"""lessons_digest.py - prints the 15 most recent lessons from tools/lessons.json."""
import json, os

p = os.path.join(os.path.dirname(__file__), "lessons.json")
lessons = json.load(open(p, encoding="utf8")) if os.path.exists(p) else []
print(f"=== LESSONS DIGEST (latest {min(15, len(lessons))} of {len(lessons)}) ===")
for L in lessons[-15:]:
    print(f"- [{L.get('severity','ERROR').upper()}] {L.get('id')}: {L.get('message')}")
