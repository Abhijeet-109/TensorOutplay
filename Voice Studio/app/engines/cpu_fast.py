r"""
cpu_fast.py — Ultra-light Pocket-TTS ONNX CPU engine wrapper (0 GB VRAM fallback).
"""
import os
import sys
import tempfile
import numpy as np

STUDIO_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PROJECT_ROOT = os.path.dirname(STUDIO_ROOT)
POCKET_DIR = os.path.join(PROJECT_ROOT, "_tools", "pocket_tts")
if POCKET_DIR not in sys.path:
    sys.path.insert(0, POCKET_DIR)

from engines.master_fx import prepare_reference_clip


class CpuFastEngine:
    name = "cpu_fast"
    sample_rate = 24000

    def __init__(self, precision: str = "fp32", log_fn=print):
        from pocket_tts_onnx import PocketTTSOnnx
        log_fn(f"[CPU Fast] Loading Pocket-TTS ONNX ({precision})...")
        self.tts = PocketTTSOnnx(
            models_dir=os.path.join(POCKET_DIR, "onnx"),
            language="english_2026-04",
            precision=precision,
            temperature=0.7,
            lsd_steps=2,
        )
        self.sample_rate = self.tts.sample_rate
        self._emb_cache = {}

    def _get_embedding(self, ref_audio_path: str):
        key = (os.path.abspath(ref_audio_path), os.path.getmtime(ref_audio_path))
        if key not in self._emb_cache:
            with tempfile.TemporaryDirectory() as td:
                clean_wav = prepare_reference_clip(ref_audio_path, os.path.join(td, "ref_8s.wav"), max_secs=8.0)
                self._emb_cache[key] = self.tts.encode_voice(clean_wav)
        return self._emb_cache[key]

    def synthesize_segments(self, segments, ref_audio_path: str, ref_text: str = "", emotion: float = 0.5, voice_lock: float = 0.6, progress_cb=None, cancel_event=None):
        self.tts.temperature = 0.45 + 0.45 * float(emotion)
        self.tts.lsd_steps = 2 if voice_lock < 0.7 else 3
        emb = self._get_embedding(ref_audio_path)
        text_total = sum(1 for k, _ in segments if k == "text")
        done = 0
        out = []
        for kind, val in segments:
            if cancel_event and cancel_event.is_set():
                raise RuntimeError("Cancelled by user")
            if kind == "pause":
                out.append(("pause", val))
            else:
                wav = self.tts.generate(val, voice=emb).astype(np.float32)
                out.append(("audio", wav))
                done += 1
                if progress_cb:
                    progress_cb(done, text_total, val)
        return out
