# Tensor Outplay — Studio Core Architecture

- **Active Plugins (`.agents/plugins/`):**
  - `aitrends-2d-studio/` — Independent **Short-Form (`9:16`)** production plugin & rules
  - `tensor-longform-studio/` — Dedicated **Hybrid Long-Form (`16:9`)** 6-Act plugin & rules
- **Shared Core Engine (`aitrends-2d-studio/`):**
  - `engine/` (`core.js`, `rig2d.js`, `fx2d.js`, `ui2d.js`, `longform.js`, `player.js`, `styles.js`, `three-kit.js`)
  - `audio/` (`dsp.py`, `music.py`, `sfx.py`, `mix.py`)
  - `tools/` (`new_project.py`, `new_longform_project.py`, `transcribe.py`, `beats.py`, `assemble_chapters.py`, `doctor.py`)
- **Voice Cloning & Desktop TTS (`_tools/`):**
  - `_tools/VoiceStudio/Launch_VoiceStudio.bat` & `_tools/Voice Studio App/`
- **Brand Canon & Thumbnail Scripts (`01_Brand/`):**
  - `Logos/`, `Banners/`, `Character_Canon/`, `Branding_And_Thumb_Scripts/`
- **Content Pipelines (`03_Content/`):**
  - `Short_Form/` (Shorts training videos, VO inputs, exported MP4s; active working code in `aitrends-2d-studio/projects/`)
  - `Long_Form/` (Long-Form guides, training videos, VO inputs, Act-modular `Working_Projects/`, exported MP4s)
