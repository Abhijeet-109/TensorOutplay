#!/usr/bin/env python3
"""
DEPRECATED: Use `python pipeline.py gate --project <slug> --stage render` for all new projects.
Kept solely for legacy projects via `--legacy`.

gate_check.py v2 - refuses to let a project be built/rendered unless the production gates actually happened AND the code lints clean.
Run from the REPO ROOT (the folder that contains aitrends-2d-studio):

    python gate_check.py --project my-video --stage scenes   # before writing scene files
    python gate_check.py --project my-video                  # before ANY full render (default stage = render)
    python gate_check.py --project old-video --legacy        # old project: lint without --strict

Exit 0 = OK. Exit 1 = STOP: do the missing step with the user. Never edit, bypass or work around this file.
It checks that evidence files exist (stubs containing TODO-GATE do not count), that the USER recorded approvals (approve.py),
and that tools/lint_project.py passes. It cannot judge quality; it stops the accidental skip.
"""
import argparse, json, os, subprocess, sys

def find(proj, name):
    for r, _, fs in os.walk(proj):
        if name in fs:
            p = os.path.join(r, name)
            try:
                txt = open(p, encoding="utf8", errors="ignore").read()
            except OSError:
                continue
            if len(txt.strip()) > 40 and "TODO-GATE" not in txt:
                return p
    return None

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    ap.add_argument("--root", default="aitrends-2d-studio/projects")
    ap.add_argument("--stage", choices=["scenes", "render"], default="render")
    ap.add_argument("--legacy", action="store_true", help="old project: do not use --strict lint")
    ap.add_argument("--strict-approvals", action="store_true", help="require manual approve.py entries in approvals.json")
    a = ap.parse_args()
    proj = os.path.join(a.root, a.project)
    if not os.path.isdir(proj):
        print(f"STOP: project folder not found: {proj}"); sys.exit(1)
    missing = []
    if not find(proj, "FACTS.md"): missing.append("Gate 2A: FACTS.md (locked facts/numbers) missing, empty or still a stub")
    if not find(proj, "01_debate.md"): missing.append("Gate 2B: hook-director/01_debate.md missing or stub")
    if not find(proj, "02_last_beat.md"): missing.append("Gate 2B: hook-director/02_last_beat.md missing or stub")
    if not (find(proj, "VO_SCRIPT.md") or find(proj, "04_script.md") or find(proj, "script.md") or find(proj, "transcript.txt")):
        missing.append("Gate 2C: copy-ready script (VO_SCRIPT.md / 04_script.md / script.md / transcript.txt) missing or stub")
    af = os.path.join(proj, "approvals.json")
    appr = json.load(open(af)) if os.path.exists(af) else {}
    if a.strict_approvals and not appr.get("script_approved"):
        missing.append(f"Gate 2D: user has not approved the script (user runs: python approve.py {a.project} script)")
    if a.stage == "render":
        if not find(proj, "words.json"): missing.append("Voice: words.json missing (the user's voiceover was not transcribed)")
        if not os.path.exists(os.path.join(proj, "build", "sheets", "sheet_01.png")):
            missing.append("Gate 3B: QC contact sheet (build/sheets/sheet_01.png) missing")
        if a.strict_approvals:
            if not appr.get("voice_source"): missing.append(f"Voice: voice source not recorded (user runs: python approve.py {a.project} voice)")
            if not appr.get("sheet_approved"): missing.append(f"Gate 3B: user has not approved the QC contact sheet (user runs: python approve.py {a.project} sheet)")
        lint = os.path.join("aitrends-2d-studio", "tools", "lint_project.py")
        if os.path.exists(lint):
            cmd = [sys.executable, "tools/lint_project.py", "--project", a.project] + ([] if a.legacy else ["--strict"])
            r = subprocess.run(cmd, cwd="aitrends-2d-studio", capture_output=True, text=True)
            if r.returncode != 0:
                tail = "\n".join(r.stdout.strip().splitlines()[-12:])
                missing.append("Lint failed (fix every ERROR):\n" + tail)
        else:
            missing.append("tools/lint_project.py is missing: the rewire pack is not installed")
    if missing:
        print(f"STOP. These gates are not satisfied for '{a.project}':")
        for m in missing: print("  - " + m)
        print("Do the missing step with the user. Do not render. Do not work around this check.")
        sys.exit(1)
    print(f"OK: all gates for stage '{a.stage}' are satisfied for '{a.project}'.")

if __name__ == "__main__":
    main()
