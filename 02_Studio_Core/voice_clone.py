"""
voice_clone.py — Lightweight local zero-shot voice cloning CLI (Pocket-TTS ONNX, CPU-friendly, 0 GB VRAM).

Examples:
  python 02_Studio_Core/voice_clone.py --voice abhijeet --text "Wait... what happens if you never sleep?" --out test_abhijeet.wav
  python 02_Studio_Core/voice_clone.py --voice mike --text "Listen close, champ. Pain is your alarm bell." --out test_mike.wav
  python 02_Studio_Core/voice_clone.py --voice abhijeet --script story_vo.txt --out final_vo.mp3
"""
import argparse
import os
import re
import subprocess
import sys
import tempfile
import time
import numpy as np
import soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
POCKET_DIR = os.path.join(ROOT, "_tools", "pocket_tts")
SAMPLES_DIR = os.path.join(ROOT, "02_Studio_Core", "Voice_Samples")
sys.path.insert(0, POCKET_DIR)

NAMED_VOICES = {
    "abhijeet": os.path.join(SAMPLES_DIR, "abhijeet", "abhijeet_voice_v1.wav"),
    "abhijeet_v1": os.path.join(SAMPLES_DIR, "abhijeet", "abhijeet_voice_v1.wav"),
    "abhijeet_design": os.path.join(SAMPLES_DIR, "abhijeet", "abhijeet_designed.wav"),
    "mike": os.path.join(SAMPLES_DIR, "mike_tyson", "mike_tyson_ref.wav"),
    "mike_tyson": os.path.join(SAMPLES_DIR, "mike_tyson", "mike_tyson_ref.wav"),
}


def resolve_voice(v: str, tmpdir: str, max_secs: float = 8.0) -> str:
    low = v.lower().strip()
    p = NAMED_VOICES.get(low, v)
    # Also support folder alias: Voice_Samples/<name>/<first audio file>
    if not os.path.exists(p):
        cand_dir = os.path.join(SAMPLES_DIR, v)
        if os.path.isdir(cand_dir):
            for fn in sorted(os.listdir(cand_dir)):
                if fn.lower().endswith((".wav", ".mp3", ".m4a")) and not fn.startswith("demo_"):
                    p = os.path.join(cand_dir, fn)
                    break
    if not os.path.exists(p):
        raise FileNotFoundError(f"Voice reference not found: {p}")
    wav_path = os.path.join(tmpdir, "ref_24k_mono.wav")
    # Standardize to 24kHz mono PCM16 and cap to 8s so mimi_encoder stays <350MB RAM on 8GB machines
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", p,
            "-af", "silenceremove=start_periods=1:start_silence=0.1:start_threshold=-45dB",
            "-t", str(max_secs), "-ar", "24000", "-ac", "1", "-c:a", "pcm_s16le", wav_path,
        ],
        check=True,
    )
    return wav_path


def split_chunks(raw: str):
    """Split script into speakable chunks while preserving [PAUSE X.Xs] markers."""
    tokens = re.split(r"(\[PAUSE\s+[\d.]+s?\])", raw.strip(), flags=re.IGNORECASE)
    out = []
    for tok in tokens:
        tok = tok.strip()
        if not tok:
            continue
        m = re.match(r"\[PAUSE\s+([\d.]+)s?\]", tok, flags=re.IGNORECASE)
        if m:
            out.append(("pause", float(m.group(1))))
            continue
        for sent in re.split(r"(?<=[.!?])\s+|\n+", tok):
            s = sent.strip()
            if s:
                out.append(("text", s))
    return out


def main():
    ap = argparse.ArgumentParser(description="Lightweight local voice cloning via Pocket-TTS ONNX")
    ap.add_argument("--voice", default="abhijeet", help="Voice alias (abhijeet | mike | path/to/ref.wav|mp3)")
    ap.add_argument("--text", help="Inline text to synthesize")
    ap.add_argument("--script", help="Path to plain-text script file")
    ap.add_argument("--out", required=True, help="Output .wav or .mp3 path")
    ap.add_argument("--precision", choices=["fp32", "int8"], default="fp32", help="fp32 (crisp) or int8 (ultra-light)")
    ap.add_argument("--temp", type=float, default=0.7, help="Sampling temperature (0.5-0.9)")
    ap.add_argument("--steps", type=int, default=2, help="Flow steps (1-4; 2 balances quality & speed)")
    ap.add_argument("--gap", type=float, default=0.18, help="Natural pause (seconds) between sentences")
    args = ap.parse_args()

    if not args.text and not args.script:
        ap.error("Provide --text or --script")
    raw_text = args.text if args.text else open(args.script, encoding="utf-8").read()
    chunks = split_chunks(raw_text)

    from pocket_tts_onnx import PocketTTSOnnx
    t0 = time.time()
    tts = PocketTTSOnnx(
        models_dir=os.path.join(POCKET_DIR, "onnx"),
        language="english_2026-04",
        precision=args.precision,
        temperature=args.temp,
        lsd_steps=args.steps,
    )
    print(f"Model loaded ({args.precision}) in {time.time() - t0:.2f}s")

    with tempfile.TemporaryDirectory() as td:
        ref_wav = resolve_voice(args.voice, td)
        voice_emb = tts.encode_voice(ref_wav)
        sr = tts.sample_rate
        pieces = []
        for idx, (kind, val) in enumerate(chunks):
            if kind == "pause":
                pieces.append(np.zeros(int(val * sr), dtype=np.float32))
            else:
                print(f"  [{idx+1}/{len(chunks)}] {val}")
                wav = tts.generate(val, voice=voice_emb).astype(np.float32)
                pieces.append(wav)
                pieces.append(np.zeros(int(args.gap * sr), dtype=np.float32))

        full = np.concatenate(pieces) if pieces else np.zeros(sr, dtype=np.float32)
        os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
        if args.out.lower().endswith(".mp3"):
            tmp_wav = os.path.join(td, "out.wav")
            sf.write(tmp_wav, full, sr)
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp_wav, "-ar", "48000", "-b:a", "192k", args.out], check=True)
        else:
            sf.write(args.out, full, sr)
        print(f"WROTE {args.out} ({len(full)/sr:.2f}s audio)")


if __name__ == "__main__":
    main()
