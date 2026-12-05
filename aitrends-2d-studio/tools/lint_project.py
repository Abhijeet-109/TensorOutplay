#!/usr/bin/env python3
"""
lint_project.py - EXECUTABLE LESSONS. Every mistake the channel owner has ever pointed out that can be detected in
code is checked here, automatically, in seconds, for free (no render, no credits).

Run from the aitrends-2d-studio folder:
    python tools/lint_project.py --project sun-vanished
    python tools/lint_project.py --project my-new-video --strict      (new projects: local cast/duplicate assets are errors)

Exit code 1 if any ERROR. The workflow requires exit code 0 before scenes are shown or rendered.

Built-in rules (all verified against the real engine):
  EXPR_OBJECT      expr: EXPR.shocked      -> face() does EXPR[o.expr]; an object becomes "[object Object]" -> silent neutral face
  EXPR_UNKNOWN     expr: 'happyish'         -> not a key of EXPR -> silent neutral face
  POSE_UNKNOWN     POSES.xyz / pose key not in POSES
  EASE_UNKNOWN     ease.power3InOut         -> not defined in engine/core.js -> crash / NaN
  IMPORT_MISSING   import { x } from '/engine/y.js' where y.js does not export x
  DEPRECATED_USE   using a function listed in shared_assets/deprecated.json (e.g. the old Earth)
  FIGURE_OUTFIT    drawFigure(...) without outfit: (anonymous stick figure instead of the cast)
  CAST_LOCAL       scenes/cast.js defines its own characters instead of re-exporting the canonical cast
  CAST_UNKNOWN     outfit: SOMETHING that is not exported by the canonical cast
  NO_SHARED_ASSET  project imports nothing from /shared_assets (it is rebuilding the world from scratch)
  LOCAL_DUP_ASSET  project defines its own earth/sun/city/skyline/bridge/car instead of the canonical asset
  LESSON:<id>      any regex rule appended to tools/lessons.json (see add_lesson.py)
"""
import argparse
import glob
import json
import os
import re
import sys


def read(p):
    return open(p, encoding="utf8", errors="ignore").read()


def line_of(src, idx):
    return src.count("\n", 0, idx) + 1


def calls(src, name):
    """yield (line, argtext) for every name( ... ) with balanced brackets."""
    for m in re.finditer(r"\b" + name + r"\s*\(", src):
        i, depth, j = m.end(), 1, m.end()
        while j < len(src) and depth:
            c = src[j]
            if c in "([{":
                depth += 1
            elif c in ")]}":
                depth -= 1
            j += 1
        yield line_of(src, m.start()), src[i:j - 1]


def engine_info():
    exports = {}
    for f in glob.glob("engine/*.js"):
        s = read(f)
        names = set(re.findall(r"export\s+(?:async\s+)?function\s+(\w+)", s)) | set(
            re.findall(r"export\s+(?:const|let|var|class)\s+(\w+)", s))
        for m in re.finditer(r"export\s*\{([^}]*)\}", s):
            names |= {x.strip().split(" as ")[-1].strip() for x in m.group(1).split(",") if x.strip()}
        exports["/engine/" + os.path.basename(f)] = names
    rig = read("engine/rig2d.js")
    m = re.search(r"export const EXPR\s*=\s*\{(.*?)\n\};", rig, re.S)
    expr = set(re.findall(r"(\w+)\s*:\s*\{\s*eyes", m.group(1))) if m else None
    m = re.search(r"export const POSES\s*=\s*\{(.*?)\n\};", rig, re.S)
    poses = set(re.findall(r"^\s{2}(\w+)\s*:", m.group(1), re.M)) if m else None
    core = read("engine/core.js")
    m = re.search(r"export const ease\s*=\s*\{(.*?)\n\};", core, re.S)
    ease = set(re.findall(r"^\s{2}(\w+)\s*:", m.group(1), re.M)) if m else None
    return exports, expr, poses, ease


def canonical_cast():
    p = "shared_assets/cast/cast_CANONICAL.js"
    return set(re.findall(r"export const (\w+)", read(p))) if os.path.exists(p) else set()


def tokens(name):
    parts = re.findall(r"[A-Z]?[a-z]+|[A-Z]+(?![a-z])|\d+", name)
    return {p.lower() for p in parts}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    ap.add_argument("--strict", action="store_true", help="new project: CAST_LOCAL / LOCAL_DUP_ASSET / NO_SHARED_ASSET are errors")
    ap.add_argument("--quiet", action="store_true")
    a = ap.parse_args()
    proj = os.path.join("projects", a.project)
    if not os.path.isdir(proj):
        print("project not found:", proj)
        sys.exit(2)

    exports, EXPR, POSES, EASE = engine_info()
    cast_ok = canonical_cast()
    dep = json.load(open("shared_assets/deprecated.json")) if os.path.exists("shared_assets/deprecated.json") else {}
    ctok = json.load(open("shared_assets/canonical_tokens.json")) if os.path.exists("shared_assets/canonical_tokens.json") else {}
    lessons = json.load(open("tools/lessons.json")) if os.path.exists("tools/lessons.json") else []

    files = sorted(glob.glob(os.path.join(proj, "scenes", "**", "*.js"), recursive=True))
    issues = []  # (severity, rule, file, line, message)
    soft = "ERROR" if a.strict else "WARN"

    def add(sev, rule, f, ln, msg):
        issues.append((sev, rule, os.path.relpath(f, proj).replace("\\", "/"), ln, msg))

    shared_imports = 0
    cast_file = os.path.join(proj, "scenes", "cast.js")
    for f in files:
        s = read(f)
        is_cast = os.path.abspath(f) == os.path.abspath(cast_file)
        if "/shared_assets/" in s:
            shared_imports += len(re.findall(r"from\s+['\"]/shared_assets/", s))
        # EXPR: only inside rig calls (drawFigure*, bigFace, face). Other mascots (e.g. the brain) have their own expr vocabulary.
        for cl, arg in calls(s, r"(?:drawFigure\w*|bigFace|face)"):
            for m in re.finditer(r"\bexpr\s*:\s*([^\n}]*)", arg):
                v = m.group(1)
                ln = cl + arg.count("\n", 0, m.start())
                if re.search(r"\bEXPR\.\w+", v):
                    add("ERROR", "EXPR_OBJECT", f, ln, "expr must be a STRING key (expr: 'scared'), not EXPR.xxx. face() silently shows a neutral face for an object")
                for q in re.findall(r"['\"](\w+)['\"]", v):
                    if EXPR is not None and q not in EXPR:
                        add("ERROR", "EXPR_UNKNOWN", f, ln, f"expr '{q}' is not in EXPR (silent neutral face). Valid: {', '.join(sorted(EXPR))}")
        # POSES
        if POSES:
            for m in re.finditer(r"\bPOSES\.(\w+)", s):
                if m.group(1) not in POSES:
                    add("ERROR", "POSE_UNKNOWN", f, line_of(s, m.start()), f"POSES.{m.group(1)} does not exist. Valid: {', '.join(sorted(POSES))}")
        # ease
        if EASE:
            for m in re.finditer(r"\bease\.(\w+)", s):
                if m.group(1) not in EASE:
                    add("ERROR", "EASE_UNKNOWN", f, line_of(s, m.start()), f"ease.{m.group(1)} is not defined in engine/core.js. Valid: {', '.join(sorted(EASE))}")
        # imports from engine
        for m in re.finditer(r"import\s*\{([^}]*)\}\s*from\s*['\"](/engine/\w+\.js)['\"]", s):
            have = exports.get(m.group(2))
            if have is None:
                add("ERROR", "IMPORT_MISSING", f, line_of(s, m.start()), f"{m.group(2)} does not exist")
                continue
            for n in [x.strip().split(" as ")[0].strip() for x in m.group(1).split(",") if x.strip()]:
                if n not in have:
                    add("ERROR", "IMPORT_MISSING", f, line_of(s, m.start()), f"{n} is not exported by {m.group(2)}")
        # deprecated
        for name, why in dep.items():
            for m in re.finditer(r"\b" + name + r"\b", s):
                add("ERROR", "DEPRECATED_USE", f, line_of(s, m.start()), f"{name} is deprecated: {why}")
                break
        # figures need outfits from the cast
        for ln, arg in calls(s, r"drawFigure\w*"):
            if "outfit" not in arg and not is_cast:
                add("ERROR", "FIGURE_OUTFIT", f, ln, "figure without outfit: (anonymous stick figure). Use outfit: HERO / JAKE / MAYA / ... from scenes/cast.js")
            for om in re.finditer(r"outfit\s*:\s*(\w+)", arg):
                nm = om.group(1)
                if cast_ok and nm not in cast_ok and nm[0].isupper():
                    add("ERROR", "CAST_UNKNOWN", f, ln, f"outfit {nm} is not in the canonical cast ({', '.join(sorted(cast_ok))}). New characters need the owner's approval")
        # local duplicates of canonical assets
        if os.sep + "sets" + os.sep in f or is_cast:
            for m in re.finditer(r"(?:export\s+)?function\s+(\w+)", s):
                fn = m.group(1)
                hit = [k for k in ctok if k in tokens(fn)]
                if hit and not fn.startswith("_"):
                    add(soft, "LOCAL_DUP_ASSET", f, line_of(s, m.start()),
                        f"{fn}() rebuilds the '{hit[0]}' asset. Reuse: {ctok[hit[0]]}")
        # lessons from the owner
        for L in lessons:
            try:
                for m in re.finditer(L["pattern"], s):
                    add(L.get("severity", "ERROR").upper(), "LESSON:" + L["id"], f, line_of(s, m.start()), L["message"])
            except re.error:
                pass

    # cast.js must re-export
    if os.path.exists(cast_file):
        cs = read(cast_file)
        if "cast_CANONICAL" not in cs:
            names = re.findall(r"export const (\w+)", cs)
            add(soft, "CAST_LOCAL", cast_file, 1, f"cast.js defines its own characters {names}. It must be only: export * from '/shared_assets/cast/cast_CANONICAL.js';")
    else:
        add("ERROR", "CAST_LOCAL", cast_file, 1, "scenes/cast.js is missing")
    if shared_imports == 0 and any(os.sep + "shots" + os.sep in f for f in files):
        add(soft, "NO_SHARED_ASSET", proj, 0, "no import from /shared_assets anywhere: the project is rebuilding earth/sun/city/cast from scratch. Read shared_assets/REGISTRY.md")

    # Upgrade A: Tone map (SFX_TONE + EXPR_TONE) and Shot Cards
    tone_map = json.load(open("tools/tone_map.json", encoding="utf8")) if os.path.exists("tools/tone_map.json") else {}
    shots_path = os.path.join(proj, "story", "shots.json")
    shots_data = json.load(open(shots_path, encoding="utf8")) if os.path.exists(shots_path) else {}
    default_mood = (shots_data.get("music") or [{}])[0].get("mood", "tension")
    shot_moods = {}
    for sh in shots_data.get("shots", []):
        sid = sh.get("id", "?")
        mood = sh.get("mood") or default_mood
        shot_moods[sid] = mood
        t_rule = tone_map.get(mood, {})
        forb_sfx = set(t_rule.get("sfx_forbidden", []))
        for cue in sh.get("sfx", []):
            nm = os.path.splitext(os.path.basename(str(cue.get("name", ""))))[0].lower()
            if nm in forb_sfx:
                add("ERROR", "SFX_TONE", "story/shots.json", 0, f"{sid}: SFX '{nm}' is forbidden for mood '{mood}'")

    audit_path = os.path.join(proj, "build", "expr_audit.json")
    if os.path.exists(audit_path):
        for rec in json.load(open(audit_path, encoding="utf8")):
            sid = rec.get("shot", "?")
            ex_name = str(rec.get("expr", ""))
            mood = shot_moods.get(sid, default_mood)
            forb_expr = set(tone_map.get(mood, {}).get("expr_forbidden", []))
            if ex_name in forb_expr:
                add("ERROR", "EXPR_TONE", "build/expr_audit.json", 0, f"{sid}: runtime expr '{ex_name}' is forbidden for mood '{mood}'")

    cards_path = os.path.join(proj, "story", "shot_cards.json")
    cards = {}
    if os.path.exists(cards_path):
        cards = {c.get("id"): c for c in json.load(open(cards_path, encoding="utf8")).get("cards", []) if isinstance(c, dict)}
        mf_path = os.path.join(proj, "assets", "ASSET_MANIFEST.json")
        manifest_ids = {i.get("id") for i in json.load(open(mf_path, encoding="utf8")).get("assets", [])} if os.path.exists(mf_path) else set()
        for sh in shots_data.get("shots", []):
            sid = sh.get("id")
            c = cards.get(sid)
            if not c:
                add("ERROR", "SHOT_CARD_MISSING", "story/shot_cards.json", 0, f"{sid}: missing shot card")
                continue
            if len(c.get("parallax_layers", [])) < 4:
                add("ERROR", "SHOT_CARD_LAYERS", "story/shot_cards.json", 0, f"{sid}: needs >= 4 named parallax_layers")
            if str(sh.get("line", "")).strip() and not c.get("talk"):
                add("ERROR", "SHOT_CARD_TALK", "story/shot_cards.json", 0, f"{sid}: spoken line requires talk=true on shot card")
            if c.get("cut_reason") not in ("match", "motion", "beat", "reveal", "contrast"):
                add("ERROR", "CUT_REASON_MISSING", "story/shot_cards.json", 0, f"{sid}: cut_reason must be one of match|motion|beat|reveal|contrast")
            if manifest_ids:
                bad_a = [aid for aid in c.get("asset_ids", []) if aid not in manifest_ids]
                if bad_a:
                    add("ERROR", "SHOT_CARD_ASSET", "story/shot_cards.json", 0, f"{sid}: unknown asset_ids {bad_a} not in ASSET_MANIFEST.json")
    elif a.strict:
        add("ERROR", "SHOT_CARDS_MISSING", "story/shot_cards.json", 0, "story/shot_cards.json is required before authoring scenes")

    # Sections 2-4: Loop state, Phrase splits, Title overlap, Countdown rate audit
    cfg_path = os.path.join(proj, "config.json")
    if os.path.exists(cfg_path) and json.load(open(cfg_path, encoding="utf-8-sig")).get("seamlessLoop"):
        non_set_scenes = [f for f in files if os.path.basename(f) not in ("cast.js", "_loop.js") and os.sep + "sets" + os.sep not in f]
        if non_set_scenes and not any("LOOP_STATE" in read(f) for f in (non_set_scenes[0], non_set_scenes[-1])):
            add("ERROR", "LOOP_STATE_UNUSED", os.path.relpath(non_set_scenes[0], proj).replace("\\", "/"), 1, "seamlessLoop=true requires importing LOOP_STATE in first and last scene files")

    bad_end_words = {"someone", "you'd", "already", "is", "the", "a", "an", "of", "to", "your", "you", "and", "or", "but", "with", "for"}
    for sh in shots_data.get("shots", []):
        line = str(sh.get("line", "")).strip()
        if not line: continue
        last_w = re.sub(r"[^a-z']", "", line.split()[-1].lower())
        if last_w in bad_end_words and cards.get(sh.get("id"), {}).get("cut_reason") != "motion":
            add(soft, "PHRASE_SPLIT", "story/shots.json", 0, f"{sh.get('id')}: line ends mid-phrase ('{last_w}'). Merge or use cut_reason='motion'")

    ta_path = os.path.join(proj, "build", "transition_audit.json")
    if os.path.exists(ta_path):
        for rec in json.load(open(ta_path, encoding="utf8")):
            add("ERROR", "TITLE_OVERLAP", "build/transition_audit.json", 0, f"{rec.get('shot')} frame {rec.get('frame')}: {rec.get('titles')} titles visible simultaneously (max 1)")

    ca_path = os.path.join(proj, "build", "countdown_audit.json")
    if os.path.exists(ca_path):
        by_shot = {}
        for rec in json.load(open(ca_path, encoding="utf8")):
            by_shot.setdefault((rec.get("shot"), rec.get("t0"), rec.get("rate", 1)), []).append(rec)
        for (sid, t0, rate), pts in by_shot.items():
            if len(pts) >= 2 and abs(pts[-1]["t"] - pts[0]["t"]) > 0.05:
                slope = (pts[-1]["value"] - pts[0]["value"]) / (pts[-1]["t"] - pts[0]["t"])
                if abs(slope + rate) > 0.03:
                    add("ERROR", "CLOCK_RATE_MISMATCH", "build/countdown_audit.json", 0, f"{sid}: countdown slope {slope:.2f}/s != -{rate:.2f}/s")

    errs = [i for i in issues if i[0] == "ERROR"]
    warns = [i for i in issues if i[0] == "WARN"]
    seen = set()
    if not a.quiet:
        for sev, rule, f, ln, msg in sorted(issues, key=lambda x: (x[0] != "ERROR", x[1], x[2], x[3])):
            key = (rule, f, msg)
            if key in seen:
                continue
            seen.add(key)
            print(f"[{sev}] {rule}  {f}:{ln}  {msg}")
    print(f"\nLINT {a.project}: {len(errs)} errors, {len(warns)} warnings across {len(files)} scene files")
    if errs:
        print("STOP: fix every ERROR (and re-run) before showing the contact sheet or rendering.")
    sys.exit(1 if errs else 0)


if __name__ == "__main__":
    main()
