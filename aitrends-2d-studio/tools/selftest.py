#!/usr/bin/env python3
"""selftest.py - Proves lint_project.py catches every known-bad fixture.
Exit 0 only if ALL bad fixtures are caught by lint_project.py.
"""
import json, os, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

FIXTURES = [
    ("EXPR_OBJECT", "scenes/01_bad.js", "import { drawFigure, EXPR } from '/engine/rig2d.js';\ndrawFigure(g, { x: 100, y: 1760, outfit: HERO, expr: EXPR.shocked });\n", None, None),
    ("CAST_UNKNOWN", "scenes/01_bad.js", "import { drawFigure } from '/engine/rig2d.js';\ndrawFigure(g, { x: 100, y: 1760, outfit: NEWGUY, expr: 'worried' });\n", None, None),
    ("LESSON:happy_sfx_in_tension", "scenes/01_bad.js", "const sfx = 'pop';\n", None, None),
    ("LESSON:half_cut_figure", "scenes/01_bad.js", "drawFigure(g, { x: 100, y: 120, outfit: HERO });\n", None, None),
    ("LESSON:fountain_wires", "scenes/01_bad.js", "g.quadraticCurveTo(100, 200, gantryX, gantryY);\n", None, None),
    ("LESSON:steam_on_electric", "scenes/01_bad.js", "// pantograph\n// smoke\n", None, None),
    ("LESSON:hand_made_clock", "scenes/01_bad.js", "const txt = rem.toFixed(1) + 's';\n", None, None),
    ("SFX_TONE", "scenes/01_ok.js", "// ok\n", {"music": [{"mood": "tension"}], "shots": [{"id": "s001", "line": "Run", "sfx": [{"name": "pop"}]}]}, None),
    ("EXPR_TONE", "build/expr_audit.json", json.dumps([{"shot": "s001", "expr": "happy"}]), {"music": [{"mood": "horror"}], "shots": [{"id": "s001", "line": "Run", "sfx": []}]}, None),
    ("LOOP_STATE_UNUSED", "scenes/01_ok.js", "// no loop state import\n", None, {"seamlessLoop": True}),
    ("TITLE_OVERLAP", "build/transition_audit.json", json.dumps([{"frame": 62, "shot": "s002", "titles": 2}]), None, None),
    ("PHRASE_SPLIT", "scenes/01_ok.js", "// ok\n", {"shots": [{"id": "s001", "line": "Back home, someone", "sfx": []}]}, None),
    ("CUT_REASON_MISSING", "story/shot_cards.json", json.dumps({"cards": [{"id": "s001", "talk": True, "parallax_layers": ["a","b","c","d"]}]}), {"shots": [{"id": "s001", "line": "Go.", "sfx": []}]}, None),
    ("CLOCK_RATE_MISMATCH", "build/countdown_audit.json", json.dumps([{"shot": "s020", "t": 25.0, "t0": 25.0, "rate": 1.0, "value": 3.0}, {"shot": "s020", "t": 25.5, "t0": 25.0, "rate": 1.0, "value": 2.2}]), None, None),
]

def run_fixture(expected_rule, rel_path, content, shots_obj, cfg_obj):
    tmp_dir = tempfile.mkdtemp(prefix="_selftest_", dir=os.path.join(ROOT, "projects"))
    slug = os.path.basename(tmp_dir)
    try:
        os.makedirs(os.path.join(tmp_dir, "scenes"), exist_ok=True)
        os.makedirs(os.path.join(tmp_dir, "story"), exist_ok=True)
        os.makedirs(os.path.join(tmp_dir, "build"), exist_ok=True)
        with open(os.path.join(tmp_dir, "scenes", "cast.js"), "w", encoding="utf8") as f:
            f.write("export * from '/shared_assets/cast/cast_CANONICAL.js';\n")
        if shots_obj:
            with open(os.path.join(tmp_dir, "story", "shots.json"), "w", encoding="utf8") as f:
                json.dump(shots_obj, f)
        if cfg_obj:
            with open(os.path.join(tmp_dir, "config.json"), "w", encoding="utf8") as f:
                json.dump(cfg_obj, f)
        target = os.path.join(tmp_dir, rel_path)
        os.makedirs(os.path.dirname(target), exist_ok=True)
        with open(target, "w", encoding="utf8") as f:
            f.write(content)
        r = subprocess.run([sys.executable, "tools/lint_project.py", "--project", slug], cwd=ROOT, capture_output=True, text=True)
        out = r.stdout + r.stderr
        ok = expected_rule in out
        print(f"{'PASS' if ok else 'FAIL'}  {expected_rule}")
        if not ok:
            print("  LINT OUTPUT:\n" + out)
        return ok
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)

def main():
    all_ok = all(run_fixture(*fx) for fx in FIXTURES)
    print("\nSELFTEST:", "ALL FIXTURES CAUGHT" if all_ok else "FAILED")
    sys.exit(0 if all_ok else 1)

if __name__ == "__main__":
    main()
