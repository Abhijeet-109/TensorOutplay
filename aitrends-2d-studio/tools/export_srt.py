#!/usr/bin/env python3
"""Export timed captions.srt from <project>/timeline/words.json for YouTube Search CC indexing."""
import argparse
import json
import os


def fmt_ts(s: float) -> str:
    h = int(s // 3600)
    m = int((s % 3600) // 60)
    sc = int(s % 60)
    ms = int(round((s - int(s)) * 1000))
    if ms >= 1000:
        sc += 1
        ms = 0
    return f"{h:02d}:{m:02d}:{sc:02d},{ms:03d}"


def build_srt(words: list) -> str:
    lines, chunk, idx = [], [], 1
    for w in words:
        chunk.append(w)
        txt = w.get("word", w.get("text", "")).strip()
        if len(chunk) >= 5 or txt.endswith((".", "!", "?")):
            st = float(chunk[0]["start"])
            en = max(st + 0.2, float(chunk[-1]["end"]))
            body = " ".join(x.get("word", x.get("text", "")).strip() for x in chunk)
            lines.append(f"{idx}\n{fmt_ts(st)} --> {fmt_ts(en)}\n{body}\n")
            idx += 1
            chunk = []
    if chunk:
        st = float(chunk[0]["start"])
        en = max(st + 0.2, float(chunk[-1]["end"]))
        body = " ".join(x.get("word", x.get("text", "")).strip() for x in chunk)
        lines.append(f"{idx}\n{fmt_ts(st)} --> {fmt_ts(en)}\n{body}\n")
    return "\n".join(lines)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True, help="Project path (e.g. projects/height-slider)")
    ap.add_argument("--out", default=None, help="Output .srt path (defaults to <project>/out/captions.srt)")
    args = ap.parse_args()

    proj = os.path.abspath(args.project)
    words_path = os.path.join(proj, "timeline", "words.json")
    if not os.path.exists(words_path):
        raise FileNotFoundError(f"Missing words.json at {words_path}")

    data = json.load(open(words_path, "r", encoding="utf-8"))
    words = data if isinstance(data, list) else data.get("words", [])
    srt = build_srt(words)

    out_path = os.path.abspath(args.out) if args.out else os.path.join(proj, "out", "captions.srt")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(srt)
    print(f"WROTE {out_path} ({len(words)} words)")


if __name__ == "__main__":
    main()
