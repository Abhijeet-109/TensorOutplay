"""tools/new_longform_project.py — Scaffold an Act-Modular Hybrid Long-Form episode.

Usage:
  python tools/new_longform_project.py --name my-episode --voice "path/to/vo.mp3" \
      [--dir "../03_Content/Long_Form/Working_Projects"] [--fps 30] [--style dusk] [--title "What If...?"]
"""
import argparse, os, shutil, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import probe_duration, save_json

DEFAULT_ACTS = [
    ("act_01_hook", "Hook & Opening Title", 0.00, 0.08),
    ("act_02_premise", "Immediate Consequences & Rules", 0.08, 0.24),
    ("act_03_science", "Science / Visual Metaphor Deep Dive", 0.24, 0.48),
    ("act_04_escalation", "Escalation & Global Perspective", 0.48, 0.72),
    ("act_05_climax", "Climax & Payoff Callbacks", 0.72, 0.92),
    ("act_06_outro", "Resolution & End-Screen Diorama", 0.92, 1.00),
]

ap = argparse.ArgumentParser()
ap.add_argument("--name", required=True)
ap.add_argument("--voice", required=True)
ap.add_argument("--script")
ap.add_argument("--dir", default=os.path.join("..", "03_Content", "Long_Form", "Working_Projects"))
ap.add_argument("--aspect", default="16:9", choices=["16:9", "9:16"])
ap.add_argument("--resolution", default="1080p", choices=["720p", "1080p", "1440p", "2160p", "4k"])
ap.add_argument("--style", default="dusk")
ap.add_argument("--fps", type=int, default=30)
ap.add_argument("--title", default="")
a = ap.parse_args()

root = os.path.abspath(os.path.join(a.dir, a.name))
for d in ["input", "timeline", "story", "scenes/sets", "build/chapters", "build/sheets", "out", "audio"]:
    os.makedirs(os.path.join(root, d), exist_ok=True)
for act_id, _, _, _ in DEFAULT_ACTS:
    os.makedirs(os.path.join(root, "scenes", "acts", act_id), exist_ok=True)

voice_dst = os.path.join("input", "voiceover" + os.path.splitext(a.voice)[1].lower())
shutil.copy2(a.voice, os.path.join(root, voice_dst))
script_dst = None
if a.script:
    script_dst = os.path.join("input", "script" + os.path.splitext(a.script)[1].lower())
    shutil.copy2(a.script, os.path.join(root, script_dst))

dur = probe_duration(os.path.join(root, voice_dst))
cfg = {
    "title": a.title or a.name,
    "mode": "longform-hybrid",
    "aspect": a.aspect,
    "resolution": a.resolution,
    "fps": a.fps,
    "style": a.style,
    "voiceover": voice_dst.replace("\\", "/"),
    "script": script_dst.replace("\\", "/") if script_dst else None,
    "duration": round(dur, 3),
    "captions": False,
    "bars": None,
    "fadeIn": 0.5,
    "fadeOut": 0.8,
    "masterTone": "cinematic",
    "music": {"enabled": True, "gainDb": -17},
    "sfx": {"enabled": True, "gainDb": -6},
    "loudness": -14,
}
save_json(os.path.join(root, "config.json"), cfg)

chapters = [
    {"id": act_id, "label": label, "start": round(dur * f0, 2), "end": round(dur * f1, 2)}
    for act_id, label, f0, f1 in DEFAULT_ACTS
]
save_json(os.path.join(root, "story", "chapters.json"), {"chapters": chapters})

cast_js = """// scenes/cast.js — Hybrid Long-Form Character Cast (Locked MC Hoodie + Companions)
export const CAST = {
  mc:   { top: 'hoodie', color: '#1e56a0', color2: '#153e75', emblem: true },
  jake: { top: 'hoodie', color: '#27ae60', color2: '#1b7a43', head: 'capBack', headColor: '#27ae60', emblem: false },
  maya: { top: 'jersey', color: '#9b59b6', head: 'ponytail', headColor: '#9b59b6' },
  doc:  { top: 'labcoat', color: '#ebe7f0', face: 'glasses' },
};
"""
with open(os.path.join(root, "scenes", "cast.js"), "w", encoding="utf-8") as f:
    f.write(cast_js)

bible_md = f"""# {a.title or a.name} — Hybrid Long-Form Story Bible

- **Mode:** Hybrid (Creator 1 Architectural Worlds + Physical Metaphors + Citations + Creator 2 Micro-Acting + Running Gags + Dialogue)
- **Duration:** `{dur:.1f}s` @ `{a.fps}fps` (`{a.aspect}` `{a.resolution}`)

## Setup -> Payoff Threads (Plan 3–5 Callbacks)
1. Recurring Prop / Counter:
2. Character Relationship Thread:
3. Pet / Mascot Moment (`cat` / `bird`):

## Breathing & Silence Drops (>= 1.2s intentional beats)
- Title hold pause after Hook:
- Comedic or dramatic silence drop:
"""
with open(os.path.join(root, "story", "bible.md"), "w", encoding="utf-8") as f:
    f.write(bible_md)

print(f"created Long-Form project: {root}  ({dur:.1f}s, {a.aspect} {a.resolution} @ {a.fps}fps)")
