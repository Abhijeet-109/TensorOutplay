#!/usr/bin/env python3
"""loop_preview.py - renders last 1.0s + first 1.0s at half-res and stitches into build/loop_preview.mp4,
then runs tools/loop_audit.py to verify seamless loop similarity >= 0.85.
"""
import argparse, json, os, subprocess, sys

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
STUDIO_DIR = os.path.dirname(TOOLS_DIR)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    ap.add_argument("--gl", default="gpu")
    a = ap.parse_args()

    proj = os.path.join(STUDIO_DIR, "projects", a.project)
    cfg = json.load(open(os.path.join(proj, "config.json"), encoding="utf-8-sig"))
    dur = float(cfg.get("duration") or 30.0)
    tail_a = max(0.0, dur - 1.0)
    build_dir = os.path.join(proj, "build")
    os.makedirs(build_dir, exist_ok=True)
    p_tail = os.path.join(build_dir, "_loop_tail.mp4")
    p_head = os.path.join(build_dir, "_loop_head.mp4")
    p_list = os.path.join(build_dir, "_loop_list.txt")
    p_aud_list = os.path.join(build_dir, "_loop_aud_list.txt")
    p_aud_mp4 = os.path.join(build_dir, "_loop_audit_tmp.mp4")
    out_mp4 = os.path.join(build_dir, "loop_preview.mp4")

    subprocess.run(["node", "render.mjs", "--project", f"projects/{a.project}", "--from", f"{tail_a:.3f}", "--to", f"{dur:.3f}", "--scale", "0.5", "--gl", a.gl, "--out", p_tail], cwd=STUDIO_DIR, check=True)
    subprocess.run(["node", "render.mjs", "--project", f"projects/{a.project}", "--from", "0", "--to", "1.0", "--scale", "0.5", "--gl", a.gl, "--out", p_head], cwd=STUDIO_DIR, check=True)

    with open(p_list, "w", encoding="utf8") as f:
        f.write(f"file '{p_tail.replace(chr(92), '/')}'\nfile '{p_head.replace(chr(92), '/')}'\n")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", p_list, "-c", "copy", out_mp4], check=True)

    with open(p_aud_list, "w", encoding="utf8") as f:
        f.write(f"file '{p_head.replace(chr(92), '/')}'\nfile '{p_tail.replace(chr(92), '/')}'\n")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", p_aud_list, "-c", "copy", p_aud_mp4], check=True)

    la = subprocess.run([sys.executable, os.path.join(TOOLS_DIR, "loop_audit.py"), "--video", p_aud_mp4])
    for tmp in (p_tail, p_head, p_list, p_aud_list, p_aud_mp4):
        if os.path.exists(tmp): os.remove(tmp)
    print(f"Wrote {out_mp4}")
    sys.exit(la.returncode)

if __name__ == "__main__":
    main()
