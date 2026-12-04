"""tools/new_project.py — create a project folder for one video.

  python tools/new_project.py --name my-video --voice "C:/path/voiceover.mp3" [--script path] \
      --aspect 16:9|9:16 --resolution 720p|1080p|1440p|2160p [--style dusk] [--fps 24] [--captions]
"""
import argparse, os, shutil, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import probe_duration, save_json

ap = argparse.ArgumentParser()
ap.add_argument("--name", required=True)
ap.add_argument("--voice", required=True)
ap.add_argument("--script")
ap.add_argument("--aspect", default="16:9", choices=["16:9", "9:16"])
ap.add_argument("--resolution", default="1080p", choices=["720p", "1080p", "1440p", "2160p", "4k"])
ap.add_argument("--style", default="dusk")
ap.add_argument("--fps", type=int, default=45)
ap.add_argument("--title", default="")
ap.add_argument("--captions", action="store_true", help="burn word-by-word captions (recommended for 9:16)")
a = ap.parse_args()

root = os.path.join("projects", a.name)
for d in ["input", "timeline", "story", "scenes/sets", "scenes/shots", "build", "out", "audio"]:
    os.makedirs(os.path.join(root, d), exist_ok=True)

# --- REWIRE: structural reuse. A new project starts WITH the canonical cast and the gate stubs, never blank. ---
GATE = "TODO-GATE (replace this file with the real content; gate_check.py rejects stubs)\n"
def _w(rel, txt):
    pth = os.path.join(root, rel)
    os.makedirs(os.path.dirname(pth), exist_ok=True)
    if not os.path.exists(pth):
        open(pth, "w", encoding="utf8").write(txt)
_w("scenes/cast.js", "// scenes/cast.js: DO NOT define characters here. The only cast lives in shared_assets/cast/cast_CANONICAL.js\n"
   "export * from '/shared_assets/cast/cast_CANONICAL.js';\n")
_w("scenes/sets/README.md", "Before writing any set: read shared_assets/REGISTRY.md. Reuse canonical Earth/Sun/city/cast first.\n"
   "Import with absolute paths, e.g. import { drawDetailedEarth } from '/shared_assets/earth/earth_detailed_CANONICAL.js';\n")
_w("FACTS.md", "# FACTS (Gate 2A)\n" + GATE)
_w("hook-director/01_debate.md", "# Debate (Gate 2B)\n" + GATE)
_w("hook-director/02_last_beat.md", "# Last beat (Gate 2B)\n" + GATE)
_w("VO_SCRIPT.md", "# VO script (Gate 2C)\n" + GATE)
_w("FIXLOG.md", "# FIXLOG: every owner-reported mistake: timestamp | cause | file:line changed | proof (still)\n")
_w("approvals.json", "{}\n")
voice_dst = os.path.join("input", "voiceover" + os.path.splitext(a.voice)[1].lower())
shutil.copy2(a.voice, os.path.join(root, voice_dst))
script_dst = None
if a.script:
    script_dst = os.path.join("input", "script" + os.path.splitext(a.script)[1].lower())
    shutil.copy2(a.script, os.path.join(root, script_dst))
dur = probe_duration(os.path.join(root, voice_dst))
cfg = {"title": a.title or a.name, "aspect": a.aspect, "resolution": a.resolution, "fps": a.fps, "style": a.style,
       "voiceover": voice_dst.replace("\\", "/"), "script": script_dst.replace("\\", "/") if script_dst else None,
       "duration": round(dur, 3), "captions": bool(a.captions), "bars": None, "fadeIn": 0, "fadeOut": 0,
       "music": {"enabled": True, "gainDb": -17}, "sfx": {"enabled": True, "gainDb": -6}, "loudness": -14}
save_json(os.path.join(root, "config.json"), cfg)
print(f"created {root}  (voiceover {dur:.1f}s, {a.aspect} {a.resolution} @ {a.fps}fps, style {a.style})")
# --- REWIRE: refresh the asset catalogue and tell the agent what to do next ---
try:
    import subprocess
    subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), "asset_registry.py")], check=False)
except Exception as e:
    print("registry refresh skipped:", e)
print("NEXT: 1) read shared_assets/REGISTRY.md  2) fill FACTS.md, hook-director/*, VO_SCRIPT.md (gates)  "
      "3) python tools/lint_project.py --project " + a.name + " --strict  4) from the REPO ROOT: python gate_check.py --project " + a.name)
