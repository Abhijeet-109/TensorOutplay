# Production OS — Architecture Recovery Record
**Date:** 2026-11-29  
**Baseline commit:** c0f21e5  
**Branch:** multi-agent-workflow

## 1. What was working (before regressions)
- LangGraph state machine with SqliteSaver checkpointing (commit a6bbcf7→5342204)
- DirectorAgent: topic evaluation, fact-checking, script generation, storyboard
- StudioAgent: pipeline routing, render.mjs invocation, mix.py audio
- GrowthAgent: packaging with YouTube/Instagram separation
- AssetsAgent: filesystem scan, engine registry, scene manifest
- AnimationDirectorAgent: per-shot camera/motion planning, motion density enforcement

## 2. Regressions introduced by ef07814 → c0f21e5

### 2.1 SceneCompiler — Earth-hardcoded (CRITICAL)
**File:** production_os/agents/scene_compiler.py  
**Problem:** Compiler imports `drawDetailedEarth`, branches entirely on `requires_earth` flag.
All non-Earth shots fall through to identical character-only stubs. The asset manifest
is loaded but never consulted for visual selection. Header text is hardcoded
("ROTATIONAL MOMENTUM", "INERTIAL HALT").  
**Impact:** Any topic that is not about Earth produces generic, non-topical scenes.

### 2.2 SceneCompiler — No run isolation (CRITICAL)
**File:** production_os/agents/scene_compiler.py lines 69-81  
**Problem:** Writes directly to `project_dir/scenes/shots/01_scenes.js` and
`project_dir/story/shots.json` with no backup, no run-ID tagging, no existing-file
protection.  
**Impact:** Every new run overwrites prior production work. If a user has hand-crafted
a scene file, it is permanently destroyed.

### 2.3 AnimationDirector — Earth-biased camera heuristics
**File:** production_os/agents/animation_director.py lines 139-155  
**Problem:** Camera and transition heuristics heavily keyword-match "earth", "globe",
"planet". Non-Earth topics receive rotating panLeft/handheld/dollyIn without
considering actual shot content (science diagrams, medical anatomy, vehicles, etc.).
Mid-shot events map exclusively to Earth or character keywords.  
**Impact:** Weak, repetitive camera work for non-Earth topics.

### 2.4 Topic evaluation — No analytics input
**File:** production_os/agents/director.py evaluate_topic()  
**Problem:** `evaluate_topic(raw_topic, video_format)` accepts no channel metrics.
The LLM prompt has no structured performance data, so it cannot prioritize based
on actual channel history.  
**Impact:** Topic selection is disconnected from channel performance.

### 2.5 Defect registry — Absent
**Problem:** No `defects` table, no capture workflow, no routing to agents.  
**Impact:** Every user-reported defect is lost between sessions.

### 2.6 Training video analysis — Absent
**Problem:** No frame extraction, no knowledge storage, no agent routing.  
**Impact:** Training videos accumulate but teach nothing.

### 2.7 Supervisor — File-existence only
**File:** production_os/orchestrator/engine.py _node_supervisor()  
**Problem:** Checks path existence and size >0. No run-ID provenance check,
no ffprobe stream validation, no visual frame inspection.  
**Impact:** Stale MP4s from previous runs can pass QC.

## 3. Components retained
- All LangGraph nodes and graph structure
- SqliteSaver checkpointing
- ModelRouter and authorized providers
- DirectorAgent script/storyboard logic
- StudioAgent render.mjs and mix.py invocation
- GrowthAgent YouTube/Instagram separation
- AssetsAgent engine registry and filesystem scan
- All existing tests (79 passing)

## 4. Components repaired in this recovery
- SceneCompiler: fully generic, asset-manifest-driven, run-isolated output
- AnimationDirector: enriched with topic-adaptive visual planning
- DirectorAgent.evaluate_topic: accepts channel_metrics
- Engine._node_research_and_facts: passes real analytics to topic evaluation
- Supervisor: adds ffprobe stream validation and run-ID provenance
- Database: adds `defects`, `training_videos`, `run_artifacts` tables
- DefectRegistry: capture → route → persist → regression-test workflow
- TrainingAgent: frame extraction, knowledge storage, agent routing

## 5. Protected files (must never be overwritten by compiler)
- aitrends-2d-studio/projects/*/scenes/sets/*.js (hand-crafted set files)
- aitrends-2d-studio/projects/*/cast.js
- aitrends-2d-studio/projects/*/config.json (existing configs only)
- 03_Content/*/Exported_Videos/** (all completed deliverables)
- .agents/skills/** (skill files, only updated via LearningEngine versioning)
- engine/*.js (engine source, never auto-modified)

## 6. Known remaining limitations
- Training video vision analysis requires authorized external model (Groq vision)
- Long-Form chapter assembly is verified structurally but not fully rendered offline
- Growth report on-screen HTML generation is CLI-fallback only
