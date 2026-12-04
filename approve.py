#!/usr/bin/env python3
"""
approve.py - the USER records approvals here. The agent must never run this for you.

    python approve.py sun-vanished script     # you approved the script / VO script
    python approve.py sun-vanished voice      # you chose the voice source (prompts you for it)
    python approve.py sun-vanished sheet      # you approved the QC contact sheet
It asks you to type the project name to confirm, so it cannot be fired by accident.
"""
import json, os, sys, time

def main():
    if len(sys.argv) != 3 or sys.argv[2] not in ("script", "voice", "sheet"):
        print(__doc__); sys.exit(2)
    slug, what = sys.argv[1], sys.argv[2]
    root = os.environ.get("PROJECTS_ROOT", "aitrends-2d-studio/projects")
    proj = os.path.join(root, slug)
    if not os.path.isdir(proj):
        print("Project not found:", proj); sys.exit(1)
    typed = input(f"Type the project name '{slug}' to confirm you ({what}) approve: ").strip()
    if typed != slug:
        print("Not confirmed."); sys.exit(1)
    f = os.path.join(proj, "approvals.json")
    d = json.load(open(f)) if os.path.exists(f) else {}
    if what == "voice":
        d["voice_source"] = input("Voice source (elevenlabs-mp3 / local-cloner / other): ").strip() or "unspecified"
    else:
        d[what + "_approved"] = True
    d[what + "_at"] = time.strftime("%Y-%m-%d %H:%M")
    json.dump(d, open(f, "w"), indent=2)
    print("Saved", f)

if __name__ == "__main__":
    main()
