#!/usr/bin/env python3
"""
motion_audit.py - objective POST-RENDER check on the real MP4 (no model opinion involved).
Catches: black frames, static shots, long dead holds, shots far less busy than a reference video.

  python tools/motion_audit.py --video build/video_silent.mp4 --shots projects/<slug>/story/shots.json
  python tools/motion_audit.py --calibrate path/to/viral_reference.mp4 --shots <its shots.json>   # writes tools/motion_baseline.json
Exit 1 = FAIL. A failed audit blocks deliver.py.
"""
import argparse, json, os, subprocess, sys
import numpy as np

W, H, SAMPLE_FPS = 90, 160, 12

def frames(video):
    cmd = ["ffmpeg", "-v", "error", "-i", video, "-vf", f"fps={SAMPLE_FPS},scale={W}:{H},format=gray", "-f", "rawvideo", "-"]
    raw = subprocess.run(cmd, capture_output=True).stdout
    n = len(raw) // (W * H)
    return np.frombuffer(raw[: n * W * H], np.uint8).reshape(n, H, W).astype(np.float32)

def shot_stats(fr, a, b):
    i0, i1 = int(a * SAMPLE_FPS), max(int(a * SAMPLE_FPS) + 2, int(b * SAMPLE_FPS))
    seg = fr[i0:i1]
    if len(seg) < 2:
        return None
    d = np.abs(np.diff(seg, axis=0))
    per_pair = d.mean(axis=(1, 2))
    changed = (d > 12).mean(axis=(1, 2))           # share of pixels that really moved
    run = best = 0
    for v in per_pair:                               # longest dead hold, in seconds
        run = run + 1 if v < 0.25 else 0
        best = max(best, run)
    return dict(energy=float(per_pair.mean()), moving=float(changed.mean()), dead_hold=best / SAMPLE_FPS,
                black=float((seg.mean(axis=(1, 2)) < 6).mean()))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video"); ap.add_argument("--calibrate"); ap.add_argument("--shots", required=True)
    ap.add_argument("--baseline", default="tools/motion_baseline.json")
    a = ap.parse_args()
    shots = json.load(open(a.shots, encoding="utf8"))["shots"]
    vid = a.calibrate or a.video
    fr = frames(vid)
    st = [(s["id"], s["start"], s["end"], shot_stats(fr, s["start"], s["end"])) for s in shots]
    st = [x for x in st if x[3]]
    if a.calibrate:
        base = dict(energy=float(np.median([x[3]["energy"] for x in st])), moving=float(np.median([x[3]["moving"] for x in st])))
        json.dump(base, open(a.baseline, "w"), indent=2); print("baseline saved", base); return
    base = json.load(open(a.baseline)) if os.path.exists(a.baseline) else dict(energy=2.0, moving=0.03)
    min_energy, min_moving = base["energy"] * 0.5, base["moving"] * 0.5
    bad = []
    for sid, s0, s1, m in st:
        why = []
        if m["black"] > 0.0: why.append("BLACK_FRAME")
        if m["energy"] < min_energy: why.append(f"LOW_MOTION energy {m['energy']:.2f} < {min_energy:.2f}")
        if m["moving"] < min_moving: why.append(f"MOSTLY_STATIC only {m['moving']*100:.1f}% of pixels move (< {min_moving*100:.1f}%)")
        if m["dead_hold"] >= 0.6: why.append(f"DEAD_HOLD {m['dead_hold']:.1f}s identical")
        if why: bad.append((sid, s0, s1, why))
    print(f"MOTION AUDIT: {len(bad)}/{len(st)} shots fail  (baseline energy {base['energy']:.2f}, moving {base['moving']*100:.1f}%)")
    for sid, s0, s1, why in bad: print(f"  {sid} {s0:.1f}-{s1:.1f}s  " + "; ".join(why))
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    main()
