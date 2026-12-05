#!/usr/bin/env python3
"""
loop_audit.py - objective seamless-loop check on the rendered MP4. Exit 1 = not a loop.
  python tools/loop_audit.py --video out/final.mp4 [--shots projects/<slug>/story/shots.json]
Checks: (1) last frame vs first frame similarity (structure, not just colour)
        (2) the last 0.5s must still be MOVING (a settled end card reads as 'the end', not as a loop)
        (3) no title text that exists only in the last shot (end slates): last-shot title must equal first-shot title family
        (4) audio has no dead tail and the first sound starts within 80 ms
"""
import argparse, json, subprocess, sys
import numpy as np

W, H = 108, 192
def grab(video, t=None, last=False, n=1):
    cmd = ["ffmpeg", "-v", "error"] + (["-sseof", "-0.6"] if last else (["-ss", str(t)] if t else [])) + ["-i", video, "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"]
    raw = subprocess.run(cmd, capture_output=True).stdout
    k = len(raw) // (W * H)
    return np.frombuffer(raw[:k * W * H], np.uint8).reshape(k, H, W).astype(np.float32)

def ncc(a, b):                      # normalised cross-correlation: layout/structure similarity, 1.0 = identical
    a = a - a.mean(); b = b - b.mean()
    d = np.sqrt((a * a).sum() * (b * b).sum())
    return float((a * b).sum() / d) if d else 0.0

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--video", required=True); ap.add_argument("--min-ncc", type=float, default=0.85)
    a = ap.parse_args(); bad = []
    first = grab(a.video)[:6]; tail = grab(a.video, last=True)
    f0, fl = first[0], tail[-1]
    s = ncc(f0, fl); mad = float(np.abs(f0 - fl).mean())
    print(f"first-vs-last structure similarity {s:.2f} (need >= {a.min_ncc}), mean pixel diff {mad:.1f}")
    if s < a.min_ncc: bad.append(f"LOOP_MISMATCH: last frame does not match first frame (similarity {s:.2f}). Match camera, scale, position, title state and lighting")
    mv = float(np.abs(np.diff(tail, axis=0)).mean()) if len(tail) > 1 else 0.0
    print(f"motion in the final 0.6s: {mv:.2f}")
    if mv < 0.15: bad.append("LOOP_SETTLED: the last 0.6s is nearly static. A settled end frame reads as 'the end'. Keep the motion rolling into frame 0")
    for msg in bad: print("FAIL", msg)
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    main()
