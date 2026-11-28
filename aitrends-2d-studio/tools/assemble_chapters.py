"""tools/assemble_chapters.py — Concatenate rendered Act MP4 chunks cleanly + mux audio.

Usage:
  python tools/assemble_chapters.py --project "<path>" [--out "out/Final_1080p.mp4"]
"""
import argparse, glob, json, os, re, subprocess, sys

ap = argparse.ArgumentParser()
ap.add_argument("--project", required=True)
ap.add_argument("--out")
a = ap.parse_args()

P = os.path.abspath(a.project)
cfg = json.load(open(os.path.join(P, "config.json"), encoding="utf-8"))
chap_dir = os.path.join(P, "build", "chapters")
parts = sorted(glob.glob(os.path.join(chap_dir, "*.mp4")))
if not parts:
    sys.exit(f"No chapter MP4 files found in {chap_dir}")

list_file = os.path.join(chap_dir, "concat_list.txt")
with open(list_file, "w", encoding="utf-8") as f:
    for p in parts:
        safe_p = p.replace("\\", "/").replace("'", "'\\''")
        f.write(f"file '{safe_p}'\n")

silent = os.path.join(P, "build", "video_silent.mp4")
subprocess.run(
    ["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", list_file, "-c", "copy", "-movflags", "+faststart", silent],
    check=True,
)
print(f"assembled {len(parts)} chapter(s) -> {silent}")

mix_wav = os.path.join(P, "build", "mix.wav")
if os.path.exists(mix_wav):
    safe = re.sub(r"[^\w\- ]+", "", cfg.get("title") or "video").strip().replace(" ", "_") or "video"
    out = a.out or os.path.join(P, "out", f"{safe}.mp4")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", silent, "-i", mix_wav, "-map", "0:v:0", "-map", "1:a:0",
         "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out],
        check=True,
    )
    print(f"FINAL ASSEMBLED VIDEO: {out}")
else:
    print(f"No build/mix.wav found yet — run audio/mix.py next to mux audio.")
