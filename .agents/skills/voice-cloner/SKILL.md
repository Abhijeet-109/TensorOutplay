---
name: voice-cloner
description: Lightweight offline zero-shot voice cloning using Pocket-TTS ONNX (CPU-friendly, 0 GB VRAM, <1 GB RAM). Clones Abhijeet, Mike Tyson, or any WAV/MP3 sample into studio-ready voiceovers via 02_Studio_Core/voice_clone.py.
---

# Lightweight Local Voice Cloner (`Pocket-TTS ONNX`)

Replaces heavy GPU/Electron voice suites cleanly on low-RAM / 4 GB VRAM systems. Runs purely via ONNX Runtime (`~530 MB` English bundle, `0 GB VRAM`, `< 1 GB` RAM, zero HuggingFace token required).

## Saved Voice Profiles (`02_Studio_Core/Voice_Samples/`)
- `--voice abhijeet`: User's own voice recording (`abhijeet_voice_v1.wav`)
- `--voice mike`: Mike Tyson reference clone (`mike_tyson_ref.wav`)
- `--voice <path/to/clip.wav|mp3>`: Any clean 5–20s speech sample

## Commands
Run from `e:\Youtube\Stick Man Story Generation` using `C:\Program Files\Python312\python.exe`:

### Browser Studio UI (1-Click Launcher)
Double-click `Launch_Voice_Cloner.bat` or run:
```powershell
& "C:\Program Files\Python312\python.exe" "02_Studio_Core\voice_studio_ui.py"
```
Opens `http://127.0.0.1:7865` with saved profile picker, custom audio upload, live playback, and WAV/MP3 export (`02_Studio_Core/Voice_Outputs/`).

### CLI Single Line Preview
```powershell
& "C:\Program Files\Python312\python.exe" "02_Studio_Core\voice_clone.py" --voice abhijeet --text "Wait... what happens if you never sleep?" --out preview.wav
```

### Full Multi-Sentence Script with `[PAUSE 1.2s]` Markers
```powershell
& "C:\Program Files\Python312\python.exe" "02_Studio_Core\voice_clone.py" --voice mike --script story_vo.txt --out 03_Content\Short_Form\Audio_Inputs\mike_short.mp3 --precision fp32
```

### Options
- `--precision fp32` (default, crispest vocal texture) or `--precision int8` (ultra-fast lower memory)
- `--steps 2` (flow steps `1–4`; higher gives smoother inflection)
- `--temp 0.7` (expressiveness)
- `--gap 0.18` (natural inter-sentence pause in seconds; also supports explicit `[PAUSE X.Xs]` inline)
