#!/usr/bin/env python3
"""
qa_ending.py - objective QA for the OPENING, ENDING, LOOP SEAM and AUDIO TAIL of a short-form video.
Catches the failures that make a video look amateur: truncated endings, black first frame,
hard audio cuts, loop seams that jump, and platform cuts made by chopping another version.

Usage:
  python qa_ending.py VIDEO.mp4 --mode cta   [--out qa_out]
  python qa_ending.py VIDEO.mp4 --mode loop  [--compare OTHER_VERSION.mp4] [--out qa_out]

--mode cta   : video ends on a designed question/CTA beat (YouTube-style full version)
--mode loop  : video must flow from its last frame/sound back into frame 0 (Reels-style loop)
--compare    : another render of the same project. Detects "this file is just the other file
               with the end chopped off".

Needs: ffmpeg, ffprobe, numpy. Exit code 1 if any FAIL.
Contact sheets are written to --out: LOOK AT THEM (qa_start.jpg, qa_end.jpg, qa_removed_tail.jpg).
"""
import argparse
import json
import os
import subprocess
import sys

import numpy as np

W, H = 108, 192


def sh(cmd):
    return subprocess.run(cmd, capture_output=True)


def probe(path):
    r = sh(["ffprobe", "-v", "error", "-show_entries",
            "format=duration:stream=codec_type,width,height,r_frame_rate", "-of", "json", path])
    j = json.loads(r.stdout)
    v = next(s for s in j["streams"] if s["codec_type"] == "video")
    has_audio = any(s["codec_type"] == "audio" for s in j["streams"])
    return float(j["format"]["duration"]), v["width"], v["height"], v["r_frame_rate"], has_audio


def gray_frames(path, fps, extra_in=()):
    cmd = ["ffmpeg", "-v", "error", *extra_in, "-i", path, "-vf",
           f"fps={fps},scale={W}:{H},format=gray", "-f", "rawvideo", "-pix_fmt", "gray", "-"]
    raw = sh(cmd).stdout
    n = len(raw) // (W * H)
    return np.frombuffer(raw[: n * W * H], dtype=np.uint8).reshape(n, H, W).astype(np.float32)


def pcm(path):
    raw = sh(["ffmpeg", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", "16000",
              "-f", "s16le", "-"]).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0


def db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9) if len(x) else -120.0


def sheet(path, out, ss=None, sseof=None, t=None, fps=4, n=6):
    cmd = ["ffmpeg", "-v", "error", "-y"]
    if sseof is not None:
        cmd += ["-sseof", str(sseof)]
    if ss is not None:
        cmd += ["-ss", str(ss)]
    cmd += ["-i", path]
    if t is not None:
        cmd += ["-t", str(t)]
    cmd += ["-vf", f"fps={fps},scale=216:-1,tile={n}x1", "-frames:v", "1", out]
    sh(cmd)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--mode", choices=["cta", "loop"], default="cta")
    ap.add_argument("--compare")
    ap.add_argument("--out", default="qa_out")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    rows = []

    def add(level, name, msg):
        rows.append((level, name, msg))

    dur, w, h, fr, has_audio = probe(a.video)
    add("INFO", "format", f"{w}x{h} @ {fr}, {dur:.2f}s, audio={'yes' if has_audio else 'NO'}")
    if (w, h) != (1080, 1920):
        add("WARN", "resolution", f"{w}x{h}: short-form masters should be 1080x1920")
    if not has_audio:
        add("FAIL", "audio", "no audio track")

    # ---------- OPENING ----------
    op = gray_frames(a.video, 20, extra_in=("-t", "1.5"))
    lum = op.mean(axis=(1, 2))
    black_run = 0
    for v in lum:
        if v < 6:
            black_run += 1
        else:
            break
    if black_run >= 2:
        add("FAIL", "opening",
            f"first {black_run / 20:.2f}s is black (frame 0 luminance {lum[0]:.1f}/255). The hook must be on "
            "screen at frame 0: the feed/cover frame and the loop seam both land here.")
    elif black_run == 1:
        add("WARN", "opening",
            "frame 0 is a single black frame (usually a render/fade-in artifact). Feeds and auto-covers can pick "
            "frame 0, and a loop restarts on it: start the render on the hook frame.")
    else:
        add("PASS", "opening", f"frame 0 has content (luminance {lum[0]:.0f}/255)")
    motion = float(np.abs(np.diff(op, axis=0)).mean()) if len(op) > 1 else 0.0
    if motion < 0.3:
        add("WARN", "opening motion", "almost no motion in the first 1.5s: add a pattern interrupt")

    # ---------- ENDING (visual) ----------
    en = gray_frames(a.video, 20, extra_in=("-sseof", "-1.5"))
    elum = en.mean(axis=(1, 2))
    last_motion = np.abs(np.diff(en, axis=0)).mean(axis=(1, 2)) if len(en) > 1 else np.array([0.0])
    if elum[-1] < 6:
        add("WARN", "ending frame", "last frame is black: OK only as a deliberate hold with sound, never as a leftover")
    else:
        add("PASS", "ending frame", f"last frame has content (luminance {elum[-1]:.0f}/255)")
    if last_motion[-10:].mean() < 0.15:
        add("INFO", "ending hold", "last 0.5s is frozen: fine for a designed CTA hold, not if the animation simply ran out")
    else:
        add("INFO", "ending hold", "picture is still moving at the final frame (typical of a cut-off; confirm it is intentional)")

    # ---------- AUDIO TAIL ----------
    head = tail = None
    if has_audio:
        x = pcm(a.video)
        sr = 16000
        wins = [db(x[i:i + sr // 4]) for i in range(0, len(x) - sr // 4, sr // 4)]
        ref = float(np.median([v for v in wins if v > -50] or [-30]))
        tail = db(x[-int(0.12 * sr):])
        head = db(x[: int(0.12 * sr)])
        info = f"reference level {ref:.0f} dB, last 120ms {tail:.0f} dB, last 1.5s windows {[round(v) for v in wins[-6:]]}"
        if tail > ref - 14:
            lvl = "FAIL" if a.mode == "cta" else "WARN"
            why = ("audio is still at full level at the final sample: HARD CUT (no fade, no sting, no decay)."
                   if a.mode == "cta" else
                   "audio is at full level at the last sample. Acceptable ONLY if the last word/sound is designed "
                   "to continue into the first line (sentence loop). Verify by playing the last 2s then the first 2s.")
            add(lvl, "audio tail", f"{why} {info}")
        else:
            add("PASS", "audio tail", f"audio resolves before the end. {info}")
        if float(np.max(np.abs(x))) >= 0.995:
            add("WARN", "clipping", "peak at 0 dBFS: lower the master 1-2 dB")
        if a.mode == "loop":
            gap = abs(tail - head)
            add("WARN" if gap > 12 else "PASS", "audio seam",
                f"level jump last->first = {gap:.0f} dB" + (" (pop/gap risk at the loop point)" if gap > 12 else ""))

    # ---------- LOOP SEAM (visual) ----------
    if a.mode == "loop":
        first = op[min(black_run, len(op) - 1)]
        a0, b0 = first - first.mean(), en[-1] - en[-1].mean()
        ncc = float((a0 * b0).sum() / (np.sqrt((a0 * a0).sum() * (b0 * b0).sum()) + 1e-9))
        if black_run >= 2:
            add("FAIL", "loop seam",
                "the start is black, so the last frame cuts to black then restarts: this is a cut-off, not a loop")
        elif ncc >= 0.65:
            add("PASS", "loop seam", f"last frame and first frame share their layout (similarity {ncc:.2f})")
        elif ncc >= 0.35:
            add("WARN", "loop seam",
                f"weak visual seam (similarity {ncc:.2f}): the last frame and the first frame have different layouts. "
                "Match pose/camera/colour/shape so the restart feels continuous, or make the last line flow into the first.")
        else:
            add("FAIL", "loop seam",
                f"no visual seam (similarity {ncc:.2f}): viewers read the restart as 'the video ended', not as a loop")

    # ---------- COMPARE (platform cut made by chopping) ----------
    if a.compare:
        d2 = probe(a.compare)[0]
        short, long_ = (a.video, a.compare) if dur <= d2 else (a.compare, a.video)
        ds, dl = min(dur, d2), max(dur, d2)
        fs, fl_ = gray_frames(short, 4), gray_frames(long_, 4)
        n = min(len(fs), len(fl_))
        aligned = float(np.mean([np.abs(fs[i] - fl_[i]).mean() < 3 for i in range(n)])) if n else 0.0
        gap = dl - ds
        if aligned > 0.9 and gap > 0.8:
            sheet(long_, os.path.join(a.out, "qa_removed_tail.jpg"), ss=max(0.0, ds - 0.5), t=gap + 0.5, fps=2, n=6)
            add("FAIL", "truncation",
                f"{os.path.basename(short)} is the SAME footage as {os.path.basename(long_)} with the last "
                f"{gap:.1f}s chopped off ({aligned * 100:.0f}% of frames identical). A platform version must be a "
                "native render with its own designed ending, not a trimmed copy. qa_removed_tail.jpg shows what "
                "was thrown away.")
        else:
            add("PASS", "truncation", f"not a straight trim of the other file ({aligned * 100:.0f}% frames identical)")

    # ---------- contact sheets for the agent to LOOK at ----------
    sheet(a.video, os.path.join(a.out, "qa_start.jpg"), ss=0, t=1.5, fps=4, n=6)
    sheet(a.video, os.path.join(a.out, "qa_end.jpg"), sseof=-5, fps=1.2, n=6)

    order = {"FAIL": 0, "WARN": 1, "PASS": 2, "INFO": 3}
    print(f"\nQA REPORT  {os.path.basename(a.video)}  (mode={a.mode})\n" + "-" * 72)
    for lvl, name, msg in sorted(rows, key=lambda r: order[r[0]]):
        print(f"[{lvl:4}] {name}: {msg}")
    print("-" * 72)
    print(f"Contact sheets in {a.out}/ : qa_start.jpg (first 1.5s), qa_end.jpg (last 5s)"
          + (", qa_removed_tail.jpg" if a.compare and os.path.exists(os.path.join(a.out, 'qa_removed_tail.jpg')) else ""))
    print("MANUAL (cannot be measured): open qa_end.jpg and answer: 1) ONE clear question/CTA with 1-3 word "
          "options? 2) Is the last beat the most intense moment? 3) Any closure words ('back to normal', "
          "'the end', 'now you know')? 4) Is the CTA readable at 120px wide?")
    json.dump([dict(level=l, check=n, detail=m) for l, n, m in rows],
              open(os.path.join(a.out, "qa_report.json"), "w"), indent=2)
    sys.exit(1 if any(r[0] == "FAIL" for r in rows) else 0)


if __name__ == "__main__":
    main()
