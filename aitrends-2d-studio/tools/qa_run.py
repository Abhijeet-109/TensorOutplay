#!/usr/bin/env python3
"""qa_run.py - Runs motion_audit.py, qa_ending.py, black-frame check, and loudness check,
and writes out/qa_report.json with the video sha256 hash. Agents must never hand-write qa_report.json.
"""
import argparse, glob, hashlib, json, os, subprocess, sys

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
STUDIO_DIR = os.path.dirname(TOOLS_DIR)
REPO_ROOT = os.path.dirname(STUDIO_DIR)

def sha256_file(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    ap.add_argument("--mode", default="loop", choices=["loop", "cta"])
    a = ap.parse_args()

    proj = os.path.join(STUDIO_DIR, "projects", a.project)
    mp4s = sorted(glob.glob(os.path.join(proj, "out", "*.mp4")))
    if not mp4s:
        mp4s = sorted(glob.glob(os.path.join(proj, "build", "final.mp4")))
    if not mp4s:
        print("NO MIXED MP4 FOUND in out/*.mp4 or build/final.mp4"); sys.exit(1)
    video = mp4s[0]

    shots_json = os.path.join(proj, "story", "shots.json")
    ma = subprocess.run([sys.executable, os.path.join(TOOLS_DIR, "motion_audit.py"), "--video", video, "--shots", shots_json], capture_output=True, text=True)
    qe = subprocess.run([sys.executable, os.path.join(REPO_ROOT, ".agents", "skills", "hook-director", "scripts", "qa_ending.py"), "--mode", a.mode, video], capture_output=True, text=True)
    bf = subprocess.run(["ffmpeg", "-v", "info", "-i", video, "-vf", "blackdetect=d=0.05:pix_th=0.05", "-an", "-f", "null", "-"], capture_output=True, text=True)
    ln = subprocess.run(["ffmpeg", "-v", "info", "-i", video, "-af", "ebur128=framelog=verbose", "-vn", "-f", "null", "-"], capture_output=True, text=True)

    black_hits = [line for line in (bf.stderr or "").splitlines() if "blackdetect" in line]
    lufs_lines = [line.strip() for line in (ln.stderr or "").splitlines() if "I:" in line and "LUFS" in line]

    cfg_path = os.path.join(proj, "config.json")
    is_loop = bool(json.load(open(cfg_path, encoding="utf-8-sig")).get("seamlessLoop")) if os.path.exists(cfg_path) else False
    la_rc, la_out = 0, "skipped (non-loop)"
    if is_loop:
        la = subprocess.run([sys.executable, os.path.join(TOOLS_DIR, "loop_audit.py"), "--video", video], capture_output=True, text=True)
        la_rc, la_out = la.returncode, (la.stdout + la.stderr).strip()

    ta_path = os.path.join(proj, "build", "transition_audit.json")
    ta_hits = json.load(open(ta_path, encoding="utf8")) if os.path.exists(ta_path) else []
    passed = (ma.returncode == 0) and (len(black_hits) == 0) and (la_rc == 0) and (len(ta_hits) == 0)

    os.makedirs(os.path.join(proj, "out"), exist_ok=True)
    report = {
        "project": a.project,
        "video": os.path.relpath(video, proj).replace("\\", "/"),
        "video_sha256": sha256_file(video),
        "pass": passed,
        "motion_audit_rc": ma.returncode,
        "motion_audit_out": (ma.stdout + ma.stderr).strip(),
        "qa_ending_rc": qe.returncode,
        "qa_ending_out": (qe.stdout + qe.stderr).strip(),
        "loop_audit_rc": la_rc,
        "loop_audit_out": la_out,
        "title_overlaps": len(ta_hits),
        "black_frames": black_hits,
        "loudness_summary": lufs_lines[-1] if lufs_lines else None,
    }
    out_path = os.path.join(proj, "out", "qa_report.json")
    with open(out_path, "w", encoding="utf8") as f:
        json.dump(report, f, indent=2)
    print(f"Wrote {out_path} (pass={passed}, sha256={report['video_sha256'][:16]})")
    sys.exit(0 if passed else 1)

if __name__ == "__main__":
    main()
