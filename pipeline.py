#!/usr/bin/env python3
"""
pipeline.py - the ONLY way the agent learns what to do next. Run from the repo root.

    python pipeline.py next   --project <slug>     prints the ONE allowed next stage + its short instructions
    python pipeline.py status --project <slug>     table of every stage: PASS / FAIL(reason)
    python pipeline.py gate   --project <slug> --stage render     exit 0 only if every stage before it PASSES

Stages run in a fixed order. A stage passes only when its evidence exists AND (for human gates) approvals.json holds a
hash that still matches the files on disk, so editing scenes after you approved invalidates the approval.
"""
import argparse, glob, hashlib, json, os, re, subprocess, sys

ROOT = "aitrends-2d-studio/projects"
EXPORT = r"E:\Youtube\Stick Man Story Generation\03_Content\Short_Form\Exported_Videos"

def sha(paths, base=None):
    h = hashlib.sha256()
    for p in sorted(paths):
        if os.path.isfile(p): h.update((os.path.relpath(p, base) if base else p).replace("\\", "/").encode()); h.update(open(p, "rb").read())
    return h.hexdigest()[:16]

def files(proj, pats): return [f for p in pats for f in glob.glob(os.path.join(proj, p), recursive=True)]
def real(p, n=40):
    if not os.path.isfile(p): return False
    t = open(p, encoding="utf8", errors="ignore").read(); return len(t.strip()) > n and "TODO-GATE" not in t
def newer(a, bs): return os.path.isfile(a) and all(os.path.getmtime(a) >= os.path.getmtime(b) for b in bs if os.path.isfile(b))

HASH_SETS = {  # what each human approval is bound to
    "script": ["VO_SCRIPT.md"],
    "assets": ["scenes/sets/*.js", "assets/ASSET_MANIFEST.json"],
    "sheet":  ["scenes/**/*.js", "story/shots.json", "config.json"],
}
def approved(proj, kind):
    f = os.path.join(proj, "approvals.json")
    d = json.load(open(f, encoding="utf8")) if os.path.exists(f) else {}
    cur_hash = sha(files(proj, HASH_SETS[kind]), proj)
    if kind not in d:
        return f"GRILL-ME APPROVAL REQUIRED for '{kind}' ({os.path.basename(proj)}): present evidence and use ask_question to get explicit user approval before continuing."
    if d[kind].get("hash") != cur_hash:
        return f"'{kind}' GRILL-ME APPROVAL STALE: files changed after approval. Re-present evidence and confirm via ask_question."
    return None

def s_intake(p):
    c = os.path.join(p, "config.json")
    if not (os.path.isfile(c) and json.load(open(c, encoding="utf-8-sig")).get("voice_source")):
        return "config.json needs voice_source chosen by the user in Phase 1"
    st = subprocess.run([sys.executable, "tools/selftest.py"], cwd="aitrends-2d-studio", capture_output=True, text=True)
    if st.returncode != 0:
        return "selftest.py failed: linter no longer catches all known-bad fixtures"
    return None
def s_facts(p):
    m = [n for n in ("FACTS.md", "01_debate.md", "02_last_beat.md") if not any(real(f) for f in glob.glob(os.path.join(p, "**", n), recursive=True))]
    return f"missing/stub: {', '.join(m)}" if m else None
def s_script(p): return None if real(os.path.join(p, "VO_SCRIPT.md")) and not approved(p, "script") else (approved(p, "script") if real(os.path.join(p, "VO_SCRIPT.md")) else "VO_SCRIPT.md missing")
def s_voice(p): return None if real(os.path.join(p, "timeline", "words.json")) else "timeline/words.json missing (user's audio not transcribed)"
def s_assets(p):
    mf = os.path.join(p, "assets", "ASSET_MANIFEST.json")
    if not os.path.isfile(mf): return "assets/ASSET_MANIFEST.json missing. ASSET MANAGER: list every asset needed, mark HAVE (path in shared_assets) or NEED"
    items = json.load(open(mf, encoding="utf8")).get("assets", [])
    if not items: return "manifest is empty"
    bad = [i.get("id", "?") for i in items if i.get("status") not in ("HAVE", "NEED") or not i.get("path") or not os.path.exists(i["path"] if os.path.isabs(i["path"]) else os.path.join("aitrends-2d-studio", i["path"]))]
    return f"manifest items without an existing file (ASSET MAKER must build them): {', '.join(bad)}" if bad else None
def s_asset_sheet(p):
    pngs = files(p, ["build/assets_sheet/*.png"])
    if not pngs: return "no asset sheet. Render every asset alone on a neutral background + silhouette + 3 motion frames into build/assets_sheet/"
    if not newer(sorted(pngs)[0], files(p, ["scenes/sets/*.js"])): return "asset sheet is older than the asset code. Re-render it"
    return approved(p, "assets")
def s_scenes(p):
    sc = files(p, ["scenes/**/*.js"])
    if len(sc) < 3: return "scene files missing"
    lr = subprocess.run([sys.executable, "tools/lint_project.py", "--project", os.path.basename(p), "--strict"], cwd="aitrends-2d-studio", capture_output=True, text=True)
    if lr.returncode != 0: return "lint_project.py --strict failed:\n" + (lr.stdout + lr.stderr).strip()[-600:]
    return None
def s_sheet(p):
    s = os.path.join(p, "build", "sheets", "sheet_01.png")
    if not newer(s, files(p, HASH_SETS["sheet"])): return "contact sheet missing or older than scene code"
    if json.load(open(os.path.join(p, "config.json"), encoding="utf-8-sig")).get("seamlessLoop"):
        lp = os.path.join(p, "build", "loop_preview.mp4")
        if not newer(lp, files(p, HASH_SETS["sheet"])): return "build/loop_preview.mp4 missing or stale (run tools/loop_preview.py)"
    return approved(p, "sheet")
def s_render(p):
    v = os.path.join(p, "build", "video_silent.mp4")
    return None if newer(v, files(p, HASH_SETS["sheet"])) else "build/video_silent.mp4 missing or older than scenes/config"
def s_mix(p):
    mp4s = files(p, ["out/*.mp4"])
    if not mp4s: return "out/*.mp4 (muxed, -14 LUFS) missing"
    deps = [os.path.join(p, "build", "video_silent.mp4"), os.path.join(p, "story", "shots.json"), os.path.join(p, "input", "voiceover.mp3")]
    return None if newer(sorted(mp4s)[0], deps) else "out/*.mp4 is older than video_silent.mp4 or shots.json (re-run audio/mix.py)"
def s_qa(p):
    qp = os.path.join(p, "out", "qa_report.json")
    mp4s = files(p, ["out/*.mp4"])
    if not (os.path.isfile(qp) and mp4s): return "out/qa_report.json or out/*.mp4 missing (run tools/qa_run.py)"
    qd = json.load(open(qp, encoding="utf8"))
    if qd.get("pass") is not True: return "out/qa_report.json pass != true (run tools/qa_run.py)"
    h = hashlib.sha256(open(sorted(mp4s)[0], "rb").read()).hexdigest()
    if qd.get("video_sha256") != h: return "out/qa_report.json is STALE (video_sha256 mismatch; re-run tools/qa_run.py)"
    return None
def s_thumb(p): return None if files(p, ["out/thumb_*.png"]) else "thumbnail missing"
def s_package(p):
    y, i = os.path.join(p, "out", "youtube.md"), os.path.join(p, "out", "instagram.md")
    if not (real(y) and real(i)): return "out/youtube.md and out/instagram.md missing"
    yt, ig = open(y, encoding="utf8").read(), open(i, encoding="utf8").read()
    tags = re.findall(r"#\w+", yt) + re.findall(r"#\w+", ig)
    if any(t != t.lower() for t in tags): return "hashtags must be lowercase"
    if len(set(re.findall(r"#\w+", ig))) > 5: return "instagram allows max 5 hashtags"
    if not files(p, ["out/captions.srt"]): return "captions.srt missing"
    return None
def s_deliver(p):
    slug = os.path.basename(p); d = [x for x in glob.glob(os.path.join(EXPORT, "*")) if slug.replace("-", "").lower() in x.replace("_", "").replace("-", "").lower()] if os.path.isdir(EXPORT) else []
    need = ["*.mp4", "thumb_*.png", "youtube.md", "instagram.md", "captions.srt"]
    return None if d and all(glob.glob(os.path.join(d[0], n)) for n in need) else "not exported: copy video, thumbnail, youtube.md, instagram.md, captions.srt into a NN_Title folder under Exported_Videos, then print the clickable table"

STAGES = [
 ("intake", s_intake, "Ask the user Phase 1 questions (voice source included). Write config.json. Do not choose a voice yourself."),
 ("facts", s_facts, "Write FACTS.md, then run hook-director for 01_debate.md + 02_last_beat.md."),
 ("script", s_script, "Write VO_SCRIPT.md with ElevenLabs [emotion] + [PAUSE] tags. Run Grill-Me ask_question approval before voice."),
 ("voice", s_voice, "Wait for the user's audio. Transcribe to timeline/words.json."),
 ("assets", s_assets, "ASSET MANAGER ONLY: audit shared_assets, write assets/ASSET_MANIFEST.json (HAVE/NEED). ASSET MAKER: build every NEED asset at canonical quality (real sets, zero black voids, layered props). No scene work yet."),
 ("asset_sheet", s_asset_sheet, "Render the asset sheet. Show it via read_file. Run Grill-Me ask_question approval before scenes."),
 ("scenes", s_scenes, "Author scenes using ONLY manifest assets, keyframed posesAt/walkCycle, cameraRig({amt}), facing: (never dir:), and trimmed real SFX from E:\\Youtube\\Sound Effects\\SFX_CATALOG.json into input/sfx/. Run lint --strict until 0 errors + 0 warnings."),
 ("sheet", s_sheet, "Render --sheet + loop_preview.py. Inspect sheet_01.png via read_file & tick 01_REVIEW_CHECKLIST.md (no face/paper overlap, right facing, garden loop match). Run Grill-Me ask_question approval before render."),
 ("render", s_render, "Full render (60fps, one pass only after Grill-Me approval)."),
 ("mix", s_mix, "audio/mix.py to out/ using real SFX from input/sfx/ + multi-mood BGM."),
 ("qa", s_qa, "Run motion_audit.py + qa_ending.py; write out/qa_report.json."),
 ("thumb", s_thumb, "Thumbnail skill (3-color Anton, border flood-fill cutout, visually verify via read_file)."),
 ("package", s_package, "Follow tensor-outplay-packaging/SKILL.md STRICTLY for youtube.md, instagram.md, and captions.srt."),
 ("deliver", s_deliver, "Copy deliverables to Exported_Videos/NN_Title. Print the clickable table. Only now say 'done'."),
]
FNS = {n: f for n, f, _ in STAGES}

def run(proj, upto=None):
    out = []
    for n, f, ins in STAGES:
        if n == upto: break
        r = f(proj); out.append((n, r, ins))
        if r: break
    return out

STAGE_SKILLS = {
    "facts": ["hook-director", "viral-script-architect", "viral-dilemma-script"],
    "script": ["viral-script-architect", "viral-dilemma-script"],
    "assets": ["tensor-outplay-micro-detail"],
    "asset_sheet": ["tensor-outplay-micro-detail"],
    "scenes": ["motion-doctrine", "cut-the-curve", "gsap-core", "gsap-timeline", "hyperframes", "tensor-outplay-micro-detail", "earshot"],
    "sheet": ["01_REVIEW_CHECKLIST.md"],
    "qa": ["hook-director/scripts/qa_ending.py", "motion_audit.py", "ffmpeg-skill"],
    "thumb": ["tensor-outplay-thumbnail"],
    "package": ["tensor-outplay-packaging", "yt-analytics", "ig-analytics"],
}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("cmd", choices=["next", "status", "gate"]); ap.add_argument("--project", required=True); ap.add_argument("--stage"); ap.add_argument("--root", default=ROOT); ap.add_argument("--json", action="store_true")
    a = ap.parse_args(); proj = os.path.join(a.root, a.project)
    if not os.path.isdir(proj): print("project folder missing"); sys.exit(1)
    if a.cmd == "gate":
        bad = [(n, r) for n, r, _ in run(proj, a.stage) if r]
        if bad: print(f"STOP. Stage '{bad[0][0]}' is not satisfied: {bad[0][1]}"); sys.exit(1)
        print(f"OK: every stage before '{a.stage}' passes"); return
    res = run(proj)
    if a.cmd == "status":
        rows = []
        for n, f, ins in STAGES:
            r = next((x[1] for x in res if x[0] == n), "not reached")
            st_lbl = "PASS" if (n in [x[0] for x in res] and r is None) else ("FAIL" if r != "not reached" else "PENDING")
            rows.append({"stage": n, "status": st_lbl, "blocked_by": None if r is None else r, "instructions": ins, "required_skills": STAGE_SKILLS.get(n, [])})
        if a.json:
            print(json.dumps({"project": a.project, "stages": rows}, indent=2)); return
        for row in rows:
            lbl = "...." if row["status"] == "PENDING" else row["status"]
            print(f"{lbl:4}  {row['stage']:12} {row['blocked_by'] or ''}")
        return
    cur = next(((n, r, i) for n, r, i in res if r), None)
    if not cur:
        if a.json: print(json.dumps({"project": a.project, "stage": None, "blocked_by": None, "instructions": "ALL STAGES PASS. Project is delivered.", "required_skills": []}, indent=2))
        else: print("ALL STAGES PASS. Project is delivered.")
        return
    req_skills = STAGE_SKILLS.get(cur[0], [])
    if a.json:
        print(json.dumps({"project": a.project, "stage": cur[0], "blocked_by": cur[1], "instructions": cur[2], "required_skills": req_skills}, indent=2)); return
    print(f"NEXT STAGE: {cur[0]}\nBLOCKED BY: {cur[1]}\nDO: {cur[2]}")
    if cur[0] in ("script", "asset_sheet", "sheet"):
        print("GRILL-ME GATE: Present evidence and use ask_question (Approve / Request Changes). Only record approval hash after explicit user confirmation.")
    if req_skills:
        print(f"REQUIRED SKILLS (read & log to build/skill_ledger.json): {', '.join(req_skills)}")
    if cur[0] == "scenes":
        dig = subprocess.run([sys.executable, "tools/lessons_digest.py"], cwd="aitrends-2d-studio", capture_output=True, text=True)
        if dig.stdout.strip(): print(dig.stdout.strip())
    print(f"You may not start any later stage. Re-run `python pipeline.py next --project {a.project}` when done.")

if __name__ == "__main__":
    main()
