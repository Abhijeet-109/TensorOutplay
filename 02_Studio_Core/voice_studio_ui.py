r"""
voice_studio_ui.py — Ultra-lightweight local browser studio for Pocket-TTS ONNX (0 extra deps).
Launch via Launch_Voice_Cloner.bat or:
  "C:\Program Files\Python312\python.exe" 02_Studio_Core\voice_studio_ui.py
"""
import argparse
import base64
import json
import os
import subprocess
import sys
import tempfile
import threading
import time
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

import numpy as np
import soundfile as sf

STUDIO_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(STUDIO_DIR)
SAMPLES_DIR = os.path.join(STUDIO_DIR, "Voice_Samples")
OUTPUTS_DIR = os.path.join(STUDIO_DIR, "Voice_Outputs")
POCKET_DIR = os.path.join(ROOT, "_tools", "pocket_tts")
sys.path.insert(0, STUDIO_DIR)
sys.path.insert(0, POCKET_DIR)

from voice_clone import NAMED_VOICES, resolve_voice, split_chunks
from pocket_tts_onnx import PocketTTSOnnx

_TTS = None
_LOCK = threading.Lock()


def get_tts():
    global _TTS
    if _TTS is None:
        _TTS = PocketTTSOnnx(
            models_dir=os.path.join(POCKET_DIR, "onnx"),
            language="english_2026-04",
            precision="fp32",
            temperature=0.7,
            lsd_steps=2,
        )
    return _TTS


def list_profiles():
    os.makedirs(SAMPLES_DIR, exist_ok=True)
    profiles = []
    for entry in sorted(os.listdir(SAMPLES_DIR)):
        full = os.path.join(SAMPLES_DIR, entry)
        if os.path.isdir(full) and not entry.startswith("_"):
            clips = [f for f in sorted(os.listdir(full)) if f.lower().endswith((".wav", ".mp3", ".m4a")) and not f.startswith("demo_")]
            if clips:
                # Pick primary reference clip (prefer *_v1 or *_ref)
                best = next((c for c in clips if "v1" in c or "ref" in c), clips[0])
                profiles.append({"id": os.path.join(full, best), "label": f"{entry.replace('_', ' ').title()} ({best})"})
        elif os.path.isfile(full) and full.lower().endswith((".wav", ".mp3", ".m4a")) and not entry.startswith("demo_"):
            profiles.append({"id": full, "label": entry})
    return profiles


HTML = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tensor Outplay · Lightweight Voice Cloner</title>
<style>
  :root{--bg:#0b0f1a;--card:#131a2b;--b:#24304d;--acc:#3b82f6;--gold:#fbbf24;--txt:#f1f5f9;--mut:#94a3b8;}
  *{box-sizing:border-box} body{margin:0;background:var(--bg);color:var(--txt);font:15px/1.5 system-ui,Segoe UI,sans-serif;padding:28px 16px}
  .wrap{max-width:820px;margin:0 auto;background:var(--card);border:1px solid var(--b);border-radius:16px;padding:28px;box-shadow:0 20px 50px rgba(0,0,0,.45)}
  h1{margin:0 0 6px;font-size:22px;display:flex;align-items:center;gap:10px}
  .tag{font-size:12px;background:#1e3a5f;color:#7ee8ff;padding:3px 10px;border-radius:99px;font-weight:700}
  p.sub{margin:0 0 22px;color:var(--mut);font-size:14px}
  label{display:block;font-weight:700;font-size:13px;color:#cbd5e1;margin:14px 0 6px}
  select,textarea,input[type=file],input[type=number]{width:100%;background:#0a0e17;color:var(--txt);border:1px solid var(--b);border-radius:10px;padding:10px 12px;font:inherit}
  textarea{min-height:135px;resize:vertical}
  .row{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-top:8px}
  .actions{display:flex;gap:12px;margin-top:20px;align-items:center}
  button{background:var(--acc);color:#fff;border:0;border-radius:10px;padding:12px 22px;font-weight:700;font-size:15px;cursor:pointer}
  button:disabled{opacity:.55;cursor:wait}
  .status{font-size:13px;color:var(--gold)}
  .out{margin-top:22px;padding:16px;background:#090d16;border:1px solid var(--b);border-radius:12px;display:none}
  audio{width:100%;margin-bottom:10px}
  a.dl{display:inline-block;background:#16a34a;color:#fff;text-decoration:none;padding:8px 16px;border-radius:8px;font-weight:700;font-size:13px}
  .hint{font-size:12px;color:var(--mut);margin-top:6px}
</style>
</head>
<body>
<div class="wrap">
  <h1>Lightweight Voice Cloner <span class="tag">Pocket-TTS ONNX · 0 GB VRAM</span></h1>
  <p class="sub">Zero-shot offline voice cloning on CPU (&lt;1 GB RAM). Saved samples live in <code>02_Studio_Core/Voice_Samples/</code>.</p>

  <label>1. Choose Saved Voice Profile (or Clone a New Voice below)</label>
  <select id="voice"></select>

  <div class="row" style="grid-template-columns:1fr 1.6fr;margin-top:6px">
    <div><label>New Voice Name (to Clone &amp; Save)</label><input id="vname" type="text" placeholder="e.g. morgan_freeman"></div>
    <div><label>Upload Clean 5–10s Reference Audio (.wav / .mp3)</label><input id="file" type="file" accept=".wav,.mp3,.m4a,.ogg"></div>
  </div>

  <label>2. Script Text (supports <code>[PAUSE 1.2s]</code> markers)</label>
  <textarea id="txt" placeholder="Wait a second... what happens if your body suddenly stops feeling physical pain? [PAUSE 1.0s] Tell us below!"></textarea>
  <div class="hint">Tip: Use commas, ellipses (...), and periods for crisp pacing. Long scripts automatically split by sentence.</div>

  <div class="row">
    <div><label>Quality Steps (1-4)</label><input id="steps" type="number" min="1" max="4" value="2"></div>
    <div><label>Expressiveness (0.4-1.0)</label><input id="temp" type="number" min="0.4" max="1.0" step="0.05" value="0.7"></div>
    <div><label>Output Format</label><select id="fmt"><option value="wav">WAV (Lossless)</option><option value="mp3">MP3 (192k)</option></select></div>
  </div>

  <div class="actions">
    <button id="go">Generate Cloned Voiceover</button>
    <span id="st" class="status"></span>
  </div>

  <div id="out" class="out">
    <audio id="player" controls></audio>
    <a id="dl" class="dl" download="voiceover.wav">Download Audio</a>
    <div id="saved" class="hint"></div>
  </div>
</div>
<script>
async function loadVoices(){
  const res = await fetch('/api/voices'); const list = await res.json();
  const sel = document.getElementById('voice');
  sel.innerHTML = list.map(v => `<option value="${v.id}">${v.label}</option>`).join('');
}
loadVoices();

function toB64(file){
  return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(r.result.split(',')[1]); r.onerror=rej; r.readAsDataURL(file); });
}

document.getElementById('go').onclick = async () => {
  const btn = document.getElementById('go'), st = document.getElementById('st'), out = document.getElementById('out');
  const text = document.getElementById('txt').value.trim();
  if (!text) { st.textContent = 'Enter some script text first.'; return; }
  btn.disabled = true; st.textContent = 'Synthesizing on CPU...'; out.style.display = 'none';
  try {
    const f = document.getElementById('file').files[0];
    const body = {
      voice: document.getElementById('voice').value,
      newVoiceName: document.getElementById('vname').value.trim(),
      customBase64: f ? await toB64(f) : null,
      customName: f ? f.name : null,
      text,
      steps: +document.getElementById('steps').value,
      temp: +document.getElementById('temp').value,
      format: document.getElementById('fmt').value,
    };
    const r = await fetch('/api/generate', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || 'Failed');
    const mime = body.format === 'mp3' ? 'audio/mpeg' : 'audio/wav';
    const url = 'data:' + mime + ';base64,' + data.audioBase64;
    document.getElementById('player').src = url;
    const dl = document.getElementById('dl'); dl.href = url; dl.download = data.filename;
    document.getElementById('saved').textContent = `Saved copy to: ${data.savedPath} (${data.duration.toFixed(2)}s in ${data.elapsed.toFixed(2)}s)`;
    out.style.display = 'block'; st.textContent = 'Done!';
    if (f) loadVoices();
  } catch (e) { st.textContent = 'Error: ' + e.message; }
  finally { btn.disabled = false; }
};
</script>
</body></html>"""


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    def _json(self, code, obj):
        b = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def do_GET(self):
        p = urlparse(self.path).path
        if p == "/":
            b = HTML.encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(b)))
            self.end_headers()
            self.wfile.write(b)
        elif p == "/api/voices":
            self._json(200, list_profiles())
        else:
            self.send_error(404)

    def do_POST(self):
        if urlparse(self.path).path != "/api/generate":
            return self.send_error(404)
        try:
            n = int(self.headers.get("Content-Length", 0))
            req = json.loads(self.rfile.read(n).decode("utf-8"))
            voice = req.get("voice", "abhijeet")
            raw_text = req.get("text", "").strip()
            if not raw_text:
                return self._json(400, {"error": "Empty text"})

            os.makedirs(SAMPLES_DIR, exist_ok=True)
            os.makedirs(OUTPUTS_DIR, exist_ok=True)

            if req.get("customBase64") and req.get("customName"):
                safe_ext = os.path.splitext(os.path.basename(req["customName"]))[1].lower() or ".wav"
                raw_slug = req.get("newVoiceName") or os.path.splitext(os.path.basename(req["customName"]))[0]
                slug = "".join(c if c.isalnum() or c in "-_" else "_" for c in raw_slug.lower()).strip("_") or "custom_voice"
                folder = os.path.join(SAMPLES_DIR, slug)
                os.makedirs(folder, exist_ok=True)
                voice_path = os.path.join(folder, f"{slug}_ref{safe_ext}")
                with open(voice_path, "wb") as f:
                    f.write(base64.b64decode(req["customBase64"]))
                voice = voice_path

            fmt = "mp3" if req.get("format") == "mp3" else "wav"
            steps = max(1, min(4, int(req.get("steps", 2))))
            temp = max(0.3, min(1.1, float(req.get("temp", 0.7))))

            t0 = time.time()
            with _LOCK:
                tts = get_tts()
                tts.lsd_steps = steps
                tts.temperature = temp
                with tempfile.TemporaryDirectory() as td:
                    ref_wav = resolve_voice(voice, td)
                    emb = tts.encode_voice(ref_wav)
                    sr = tts.sample_rate
                    pieces = []
                    for kind, val in split_chunks(raw_text):
                        if kind == "pause":
                            pieces.append(np.zeros(int(val * sr), dtype=np.float32))
                        else:
                            pieces.append(tts.generate(val, voice=emb).astype(np.float32))
                            pieces.append(np.zeros(int(0.18 * sr), dtype=np.float32))
                    full = np.concatenate(pieces) if pieces else np.zeros(sr, dtype=np.float32)

                    stamp = time.strftime("%Y%m%d_%H%M%S")
                    fname = f"vo_{stamp}.{fmt}"
                    out_path = os.path.join(OUTPUTS_DIR, fname)
                    if fmt == "mp3":
                        tmp_wav = os.path.join(td, "tmp.wav")
                        sf.write(tmp_wav, full, sr)
                        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp_wav, "-ar", "48000", "-b:a", "192k", out_path], check=True)
                    else:
                        sf.write(out_path, full, sr)

            with open(out_path, "rb") as f:
                audio_b64 = base64.b64encode(f.read()).decode("ascii")
            self._json(200, {
                "filename": fname,
                "savedPath": out_path,
                "duration": len(full) / sr,
                "elapsed": time.time() - t0,
                "audioBase64": audio_b64,
            })
        except Exception as e:
            self._json(500, {"error": str(e)})


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=7865)
    ap.add_argument("--no-browser", action="store_true")
    args = ap.parse_args()

    print(f"Preloading Pocket-TTS ONNX (fp32, CPU)...")
    get_tts()
    srv = ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
    url = f"http://127.0.0.1:{args.port}"
    print(f"Voice Cloner Studio running at {url}  (Ctrl+C to stop)")
    if not args.no_browser:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    srv.serve_forever()


if __name__ == "__main__":
    main()
