r"""
benchmark_phase1.py — Prep voice transcripts & benchmark F5-TTS GPU (FP16) vs GTX 1650 VRAM.
"""
import os
import sys
import tempfile
import time
import soundfile as sf
import torch

APP_DIR = os.path.dirname(os.path.abspath(__file__))
STUDIO_ROOT = os.path.dirname(APP_DIR)
sys.path.insert(0, APP_DIR)

from engines.master_fx import prepare_reference_clip, split_script_segments, stitch_audio_segments, master_vocal
from engines.gpu_hq import GpuHqEngine, transcribe_reference


def ensure_profile_ref(slug: str, raw_src: str):
    vdir = os.path.join(STUDIO_ROOT, "voices", slug)
    ref_wav = os.path.join(vdir, "ref.wav")
    ref_txt = os.path.join(vdir, "ref.txt")
    if not os.path.exists(ref_wav):
        prepare_reference_clip(raw_src, ref_wav, max_secs=10.5)
    if not os.path.exists(ref_txt) or not open(ref_txt, encoding="utf-8").read().strip():
        txt = transcribe_reference(ref_wav)
        with open(ref_txt, "w", encoding="utf-8") as f:
            f.write(txt)
    return ref_wav, open(ref_txt, encoding="utf-8").read().strip()


def main():
    mike_src = os.path.join(STUDIO_ROOT, "voices", "mike_tyson", "mike_tyson_ref.wav")
    abh_src = os.path.join(STUDIO_ROOT, "voices", "abhijeet", "abhijeet_voice_v1.wav")
    # Ensure ref.txt matches the exact trimmed 7s clip (re-transcribe cleanly if needed)
    mike_ref = os.path.join(STUDIO_ROOT, "voices", "mike_tyson", "ref.wav")
    mike_txt_p = os.path.join(STUDIO_ROOT, "voices", "mike_tyson", "ref.txt")
    prepare_reference_clip(mike_src, mike_ref, max_secs=10.0)
    mike_txt = transcribe_reference(mike_ref)
    with open(mike_txt_p, "w", encoding="utf-8") as f: f.write(mike_txt)

    abh_ref = os.path.join(STUDIO_ROOT, "voices", "abhijeet", "ref.wav")
    abh_txt_p = os.path.join(STUDIO_ROOT, "voices", "abhijeet", "ref.txt")
    prepare_reference_clip(abh_src, abh_ref, max_secs=10.0)
    abh_txt = transcribe_reference(abh_ref)
    with open(abh_txt_p, "w", encoding="utf-8") as f: f.write(abh_txt)
    print("MIKE_REF_TXT:", mike_txt)
    print("ABH_REF_TXT:", abh_txt)

    if torch.cuda.is_available():
        torch.cuda.reset_peak_memory_stats()

    t0 = time.time()
    eng = GpuHqEngine()
    load_s = time.time() - t0

    script = (
        "What if every power station on Earth suddenly stopped working for seven days? "
        "No electricity, no internet, no phones... and nobody knows when it's coming back. "
        "Within minutes, traffic lights go dark, electric trains stop, and your phone battery becomes your most valuable possession."
    )
    segs = split_script_segments(script, max_chars=210)
    t1 = time.time()
    chunks = eng.synthesize_segments(segs, mike_ref, mike_txt, speed=1.0, emotion=0.6, voice_lock=0.65)
    gen_s = time.time() - t1

    raw_audio = stitch_audio_segments(chunks, eng.sample_rate)
    out_raw = os.path.join(STUDIO_ROOT, "temp", "bench_raw.wav")
    out_master = os.path.join(STUDIO_ROOT, "outputs", "phase1_mike_gpu_benchmark.wav")
    sf.write(out_raw, raw_audio, eng.sample_rate)
    master_vocal(out_raw, out_master, out_format="wav", polish=True, speed=1.0)

    peak_mb = torch.cuda.max_memory_allocated() / (1024 * 1024) if torch.cuda.is_available() else 0.0
    dur = len(raw_audio) / eng.sample_rate
    print(f"BENCHMARK_OK load={load_s:.2f}s gen={gen_s:.2f}s audio={dur:.2f}s rtf={gen_s/dur:.2f}x peak_vram={peak_mb:.1f}MB out={out_master}")


if __name__ == "__main__":
    main()
