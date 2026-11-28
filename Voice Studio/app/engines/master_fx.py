r"""
master_fx.py — Broadcast Vocal Mastering, Reference Clip Prep & Smooth Chunk Stitching.
"""
import os
import re
import subprocess
import numpy as np
import soundfile as sf


def prepare_reference_clip(src_path: str, out_wav: str, max_secs: float = 10.5, sample_rate: int = 24000) -> str:
    """Convert any reference audio (.mp3/.wav/.m4a) to clean mono PCM16 WAV trimmed to <= max_secs."""
    os.makedirs(os.path.dirname(os.path.abspath(out_wav)), exist_ok=True)
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", src_path,
            "-af", "silenceremove=start_periods=1:start_silence=0.1:start_threshold=-42dB",
            "-t", str(max_secs),
            "-ar", str(sample_rate), "-ac", "1", "-c:a", "pcm_s16le", out_wav,
        ],
        check=True,
    )
    return out_wav


def split_script_segments(raw_text: str, max_chars: int = 220):
    """
    Split script into speakable multi-sentence blocks (<= max_chars) while honoring [PAUSE X.Xs].
    Grouping short adjacent sentences keeps prosody flowing smoothly instead of resetting every 4 words.
    """
    tokens = re.split(r"(\[PAUSE\s+[\d.]+s?\])", raw_text.strip(), flags=re.IGNORECASE)
    out = []
    for tok in tokens:
        tok = tok.strip()
        if not tok:
            continue
        m = re.match(r"\[PAUSE\s+([\d.]+)s?\]", tok, flags=re.IGNORECASE)
        if m:
            out.append(("pause", float(m.group(1))))
            continue
        sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+|\n+", tok) if s.strip()]
        buf = ""
        for sent in sentences:
            if not buf:
                buf = sent
            elif len(buf) + 1 + len(sent) <= max_chars:
                buf = f"{buf} {sent}"
            else:
                out.append(("text", buf))
                buf = sent
        if buf:
            out.append(("text", buf))
    return out


def stitch_audio_segments(segments, sr: int, inter_gap: float = 0.08) -> np.ndarray:
    """Smoothly join audio chunks and pause blocks with 12ms micro-fades to avoid clicks."""
    fade_n = max(1, int(0.012 * sr))
    pieces = []
    for idx, (kind, val) in enumerate(segments):
        if kind == "pause":
            pieces.append(np.zeros(max(1, int(val * sr)), dtype=np.float32))
            continue
        arr = np.asarray(val, dtype=np.float32).reshape(-1)
        if len(arr) > 2 * fade_n:
            arr = arr.copy()
            arr[:fade_n] *= np.linspace(0.0, 1.0, fade_n, dtype=np.float32)
            arr[-fade_n:] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)
        pieces.append(arr)
        if inter_gap > 0 and idx < len(segments) - 1 and segments[idx + 1][0] != "pause":
            pieces.append(np.zeros(int(inter_gap * sr), dtype=np.float32))
    return np.concatenate(pieces) if pieces else np.zeros(sr, dtype=np.float32)


def master_vocal(in_wav: str, out_path: str, out_format: str = "wav", polish: bool = True, speed: float = 1.0) -> str:
    """Apply broadcast vocal EQ + compression + YouTube -14 LUFS loudness normalization."""
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    filters = []
    if abs(speed - 1.0) >= 0.02:
        clamped = max(0.75, min(1.35, float(speed)))
        filters.append(f"atempo={clamped:.3f}")
    if polish:
        filters.extend([
            "highpass=f=75",
            "equalizer=f=180:width_type=o:width=1.2:g=1.8",
            "equalizer=f=3200:width_type=o:width=1.2:g=2.2",
            "equalizer=f=7200:width_type=o:width=0.8:g=-1.5",
            "acompressor=threshold=-20dB:ratio=2.8:attack=12:release=140:makeup=2",
            "loudnorm=I=-14:TP=-1.5:LRA=7",
        ])

    cmd = ["ffmpeg", "-y", "-v", "error", "-i", in_wav]
    if filters:
        cmd.extend(["-af", ",".join(filters)])
    cmd.extend(["-ar", "48000", "-ac", "1"])
    if out_format == "mp3":
        cmd.extend(["-c:a", "libmp3lame", "-b:a", "192k", out_path])
    else:
        cmd.extend(["-c:a", "pcm_s16le", out_path])
    subprocess.run(cmd, check=True)
    return out_path
