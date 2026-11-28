r"""
gpu_hq.py — High-Quality GTX 1650 CUDA Engine (F5-TTS Flow Matching in FP16).
Keeps all downloaded checkpoints strictly inside Voice Studio\models\.
"""
import gc
import glob
import os
import tempfile
import numpy as np
import soundfile as sf
import torch

STUDIO_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODELS_DIR = os.path.join(STUDIO_ROOT, "models")
os.environ.setdefault("HF_HOME", MODELS_DIR)
os.environ.setdefault("TORCH_HOME", MODELS_DIR)
if os.path.exists(os.path.join(MODELS_DIR, "models--SWivid--F5-TTS")):
    os.environ.setdefault("HF_HUB_OFFLINE", "1")
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")

from engines.master_fx import prepare_reference_clip


def transcribe_reference(audio_path: str, log_fn=print) -> str:
    """Transcribe a short reference WAV cleanly on CPU using soundfile/ffmpeg (avoids PyAV bugs)."""
    from faster_whisper import WhisperModel
    log_fn("[Whisper] Transcribing reference clip on CPU (base.en int8)...", flush=True)
    with tempfile.TemporaryDirectory() as td:
        wav16 = prepare_reference_clip(audio_path, os.path.join(td, "ref_16k.wav"), max_secs=12.0, sample_rate=16000)
        audio_np, _ = sf.read(wav16, dtype="float32")
    cached = os.path.exists(os.path.join(MODELS_DIR, "models--Systran--faster-whisper-base.en"))
    model = WhisperModel("base.en", device="cpu", compute_type="int8", download_root=MODELS_DIR, local_files_only=cached)
    segments, _ = model.transcribe(audio_np.reshape(-1), beam_size=3, vad_filter=False)
    text = " ".join(seg.text.strip() for seg in segments).strip()
    del model
    gc.collect()
    return text


class GpuHqEngine:
    name = "gpu_hq"
    sample_rate = 24000

    def __init__(self, log_fn=print):
        from f5_tts.api import F5TTS
        self.log = log_fn
        os.makedirs(MODELS_DIR, exist_ok=True)
        device = "cuda" if torch.cuda.is_available() else "cpu"
        log_fn(f"[GPU HQ] Loading F5TTS_v1_Base on {device.upper()} (cache -> {MODELS_DIR})...", flush=True)
        ckpts = glob.glob(os.path.join(MODELS_DIR, "models--SWivid--F5-TTS", "snapshots", "*", "F5TTS_v1_Base", "*.safetensors"))
        vocs = glob.glob(os.path.join(MODELS_DIR, "models--charactr--vocos-mel-24khz", "snapshots", "*"))
        kwargs = {"model": "F5TTS_v1_Base", "device": device, "hf_cache_dir": MODELS_DIR}
        if ckpts:
            kwargs["ckpt_file"] = ckpts[0]
        if vocs:
            kwargs["vocoder_local_path"] = vocs[0]
        self.model = F5TTS(**kwargs)
        # Keep Vocos in float32 (avoids c10::Half mismatch); TU117 GTX 1650 runs FP32 well under 2.4 GB VRAM
        self.sample_rate = getattr(self.model, "target_sample_rate", 24000)

    def synthesize_segments(
        self,
        segments,
        ref_audio_path: str,
        ref_text: str = "",
        speed: float = 1.0,
        emotion: float = 0.55,
        voice_lock: float = 0.65,
        progress_cb=None,
        cancel_event=None,
    ):
        cfg_strength = 1.2 + 1.6 * float(voice_lock)     # 1.2 (natural) -> 2.8 (strict clone)
        nfe_step = int(12 + 12 * float(emotion))          # 12 (fast ~1.2x RT) -> 24 (rich nuance)
        sway_coef = -0.6 - 0.6 * float(emotion)

        text_total = sum(1 for k, _ in segments if k == "text")
        done = 0
        out = []

        with tempfile.TemporaryDirectory() as td:
            ref_10s = prepare_reference_clip(ref_audio_path, os.path.join(td, "ref_10s.wav"), max_secs=10.0)
            if not ref_text.strip():
                ref_text = transcribe_reference(ref_10s, self.log)
                txt_target = os.path.splitext(ref_audio_path)[0] + ".txt"
                try:
                    with open(txt_target, "w", encoding="utf-8") as f:
                        f.write(ref_text)
                    self.log(f"[Whisper] Saved reference transcript -> {os.path.basename(txt_target)}", flush=True)
                except Exception:
                    pass

            for kind, val in segments:
                if cancel_event and cancel_event.is_set():
                    raise RuntimeError("Cancelled by user")
                if kind == "pause":
                    out.append(("pause", val))
                    continue

                with torch.inference_mode():
                    wav, sr, _ = self.model.infer(
                        ref_file=ref_10s,
                        ref_text=ref_text,
                        gen_text=val,
                        speed=max(0.8, min(1.3, float(speed))),
                        cfg_strength=cfg_strength,
                        nfe_step=nfe_step,
                        sway_sampling_coef=sway_coef,
                        cross_fade_duration=0.15,
                        remove_silence=False,
                        show_info=lambda *a, **k: None,
                    )
                self.sample_rate = sr
                out.append(("audio", np.asarray(wav, dtype=np.float32).reshape(-1)))
                if torch.cuda.is_available():
                    torch.cuda.empty_cache()
                done += 1
                if progress_cb:
                    progress_cb(done, text_total, val)

        return out
