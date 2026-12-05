# BOOT (read first, obey always)
You do not decide the sequence. The pipeline does.
1. Before ANY action on a video: `python pipeline.py next --project <slug>` and do only what it prints.
2. After finishing a stage, run it again. Never start a stage it has not offered.
3. Human gates (script, assets, sheet): present the evidence, then STOP. Only the user runs `python approve.py`.
4. You may not edit pipeline.py, approve.py, lint_project.py, render.mjs gate lines, or approvals.json.
5. "Done" is allowed only when `python pipeline.py next` prints ALL STAGES PASS.
6. A complaint from the user = add a lesson (tools/add_lesson.py), fix, show a still. Never apologise instead.

# Workspace Master Producer Guide

When starting any new video request in this workspace (`e:\Youtube\Stick Man Story Generation`):
- **Always follow `.agents/rules/youtube_producer_workflow.md`** from Turn 1: run interactive intake questions (topic or 10 viral ideas, Short-Form vs Long-Form, aspect ratio, standalone vs series, visual style, voiceover source), deliver a **copy-ready punctuated VO script + paired scene blueprint** first, and check in frequently on preview duration, captions, style, physics, biological diagrams (`@iconify-json/healthicons` + `longform.js`), kinetic motions, HyperFrames seams, and relative element binding.
- **Voiceover Generation:** User may supply ElevenLabs audio, use our lightweight local cloner (`Launch_Voice_Cloner.bat` / `02_Studio_Core/voice_clone.py`), or resume `Voice Studio\` Phase 2–4 UI build when ready.
- **Dual Telemetry Retrieval:** Live analytics available via `yt_analytics.py` (YouTube Analytics API) and `ig_analytics.py` (Meta Graph API v27.0). Always pull fresh telemetry and present structured KPI cards + tables when asked for platform stats.
- **Shared Memory:** Check [SESSION_HANDOFF.md](file:///e:/Youtube/Stick%20Man%20Story%20Generation/02_Studio_Core/SESSION_HANDOFF.md) for current project state, deferred tasks, and saved voice paths.
- **Short-Form (`9:16` / `16:9`):** Follow `aitrends-2d-studio` (`make-2d-video`, `new-video`, `render-video`, `video-sound`, `video-styles`).
- **Long-Form (`7–12 min` 16:9):** Follow `tensor-longform-studio` (`make-longform-video`, `longform-story-architect`, `longform-world-builder`, `longform-render-and-qc`).
