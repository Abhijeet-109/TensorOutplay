"""
Script to orchestrate 4 independent external model reviews on commit ef07814.
Reviewer A (OpenRouter meta-llama/llama-3.3-70b-instruct): Architecture & Orchestration
Reviewer B (Groq openai/gpt-oss-20b): Animation & Assets
Reviewer C (OpenRouter qwen/qwen3.8-27b): Media & Deliverables
Reviewer D (OpenAI gpt-4o-mini): Models, Data, Security & Telemetry
"""

import os
import sys
import json
import time
from pathlib import Path

WORKSPACE_ROOT = Path(r"E:\Youtube\Stick Man Story Generation")
sys.path.insert(0, str(WORKSPACE_ROOT))

from production_os.config.env import settings
from groq import Groq
from openai import OpenAI

COMMON_PROMPT_PREFIX = """You are performing an adversarial, rigorous, independent code review on the Tensor Outplay Production OS repository (commit ef07814).
Your goal is to determine whether the committed changes genuinely solve the problems in the actual runtime execution path, or merely add passive classes/metadata/tests that never connect to real execution.

CRITICAL INSTRUCTIONS:
1. Provide concrete findings with:
   - Exact file and function name
   - Line numbers
   - Severity: Critical, High, Medium, Low
   - Reproduction scenario / Code proof
   - Actual real-world impact
   - Proposed technical correction
   - Whether the defect is CONFIRMED or SUSPECTED
2. Be adversarial. Do NOT assume that 71 passing tests prove the system works. Inspect the actual call chain and execution flow!
3. Answer all relevant questions from the mandatory checklist thoroughly.
"""

def read_code_files(file_list):
    content = {}
    for f in file_list:
        p = WORKSPACE_ROOT / f
        if p.exists():
            content[f] = p.read_text(encoding="utf-8", errors="replace")
        else:
            content[f] = f"[FILE NOT FOUND: {f}]"
    return content

# Run Reviewer A: Architecture & Orchestration
def run_reviewer_a():
    files = [
        "production_os/orchestrator/engine.py",
        "production_os/cli.py",
        "production_os/db/database.py"
    ]
    code = read_code_files(files)
    prompt = f"""{COMMON_PROMPT_PREFIX}
FOCUS AREA: Reviewer A — Architecture and Orchestration
- LangGraph node execution order and state propagation
- Approval gates (Gate 1, 2, 3, 4)
- Active-run locking and lock leak scenarios
- Checkpoint recovery across CLI restarts (SqliteSaver thread_id)
- Failure handling and rejection transitions
- Idempotency

MANDATORY QUESTIONS TO ANSWER:
1. Can failed or rejected runs leave a permanent active lock in active_runs table? Look at cli.py and engine.py.
2. Are all previous production approval gates preserved and reachable?
3. In cli.py resume-run, how are gates approved? Does approving Gate 1 properly advance to Gate 2, or does it re-run earlier nodes?
4. Look at _node_assets_audit and _node_animation_plan: are their outputs passed to subsequent nodes, or do subsequent nodes ignore them?

CODE CONTEXT:
--- production_os/orchestrator/engine.py ---
{code['production_os/orchestrator/engine.py']}

--- production_os/cli.py ---
{code['production_os/cli.py']}

--- production_os/db/database.py ---
{code['production_os/db/database.py']}
"""
    client = OpenAI(
        api_key=settings.openrouter_api_key,
        base_url="https://openrouter.ai/api/v1"
    )
    res = client.chat.completions.create(
        model="meta-llama/llama-3.3-70b-instruct",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.2
    )
    return res.choices[0].message.content

# Run Reviewer B: Animation & Assets via Groq openai/gpt-oss-20b (concise code excerpts to respect TPM limit)
def run_reviewer_b():
    files = [
        "production_os/agents/assets_agent.py",
        "production_os/agents/animation_director.py",
        "production_os/orchestrator/engine.py",
    ]
    code = read_code_files(files)
    prompt = f"""{COMMON_PROMPT_PREFIX}
FOCUS AREA: Reviewer B — Animation, Assets & Renderer Integration
- Assets Agent implementation and actual filesystem discovery
- Canonical asset reuse
- Scene manifest integration: DOES THE SCENE MANIFEST INFLUENCE SCENE CREATION OR IS IT PASSIVE METADATA?
- Animation Director integration with the renderer: DOES THE ANIMATION PLAN REACH RENDER.MJS / SCENE SCRIPTS?
- Earth rotation behavior: Does Earth visibly rotate in the actual canvas scene code before stopping?
- Camera and motion execution: Are camera presets actually wired to scenes?

MANDATORY QUESTIONS TO ANSWER:
1. Does the Animation Director's plan reach the actual scene renderer (render.mjs / scenes/*.js)? Where in the code does this connection happen, or is it missing?
2. Are camera presets and motion events actually executed by the canvas engine, or are they only logged in state['animation_plan']?
3. In existing scene scripts, does Earth rotate before stopping, or was it hardcoded as stopped? Does the new engine modify scene scripts?
4. Does the Assets Agent discover the complete existing asset library or only a hardcoded registry in KNOWN_ENGINE_FUNCTIONS?
5. Does the asset manifest influence scene creation?

CODE CONTEXT:
--- production_os/agents/assets_agent.py (excerpts) ---
{code['production_os/agents/assets_agent.py'][:3500]}

--- production_os/agents/animation_director.py (excerpts) ---
{code['production_os/agents/animation_director.py'][:3500]}

--- production_os/orchestrator/engine.py (excerpts) ---
{code['production_os/orchestrator/engine.py'][:2500]}
"""
    client = Groq(api_key=settings.groq_api_key)
    res = client.chat.completions.create(
        model="openai/gpt-oss-20b",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.2
    )
    return res.choices[0].message.content

# Run Reviewer C: Media & Deliverables via OpenRouter qwen/qwen3.8-27b
def run_reviewer_c():
    files = [
        "production_os/agents/studio.py",
        "production_os/orchestrator/engine.py",
        "production_os/agents/growth.py"
    ]
    code = read_code_files(files)
    prompt = f"""{COMMON_PROMPT_PREFIX}
FOCUS AREA: Reviewer C — Media, Rendering, Deliverables & Supervisor
- Audio/video muxing: mix_audio, _find_muxed_mp4, apply_audio_tail_fade
- Stale output detection: Can an old output accidentally pass as the current run's output?
- FFprobe validation in validate_media_streams
- Thumbnail generation and duration timing
- Contact sheet generation and sample density
- Supervisor validation: Does it reject corrupt, silent, or outdated video files?
- Final report completeness and verified path reporting

MANDATORY QUESTIONS TO ANSWER:
1. Does mix_audio in studio.py properly produce a muxed MP4 with audio, and does apply_audio_tail_fade process that muxed file or a silent one?
2. Can an old output file from a previous run pass as the current run's output if render.mjs or mix.py fails? Look at studio.py idempotent checks!
3. Does the Supervisor reject corrupt, silent, or outdated video files?
4. Does ffprobe validation work if ffprobe is not in system PATH or fails?
5. How is the contact sheet generated? Does it meet the 1 sample/sec requirement?

CODE CONTEXT:
--- production_os/agents/studio.py ---
{code['production_os/agents/studio.py']}

--- production_os/orchestrator/engine.py ---
{code['production_os/orchestrator/engine.py']}

--- production_os/agents/growth.py ---
{code['production_os/agents/growth.py']}
"""
    client = OpenAI(
        api_key=settings.openrouter_api_key,
        base_url="https://openrouter.ai/api/v1"
    )
    res = client.chat.completions.create(
        model="qwen/qwen3.8-27b",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.2
    )
    return res.choices[0].message.content

# Run Reviewer D: Models, Data, Security & Telemetry via OpenAI gpt-4o-mini
def run_reviewer_d():
    files = [
        "production_os/router/model_router.py",
        "production_os/config/models.yaml",
        "production_os/db/database.py",
        "production_os/agents/growth.py"
    ]
    code = read_code_files(files)
    prompt = f"""{COMMON_PROMPT_PREFIX}
FOCUS AREA: Reviewer D — Models, Data, SQLite Schema, Telemetry & Security
- Model router: Provider fallback chain, authorized providers, model names
- API usage accounting: Does every call get logged? Are tokens, durations, and costs captured?
- Database schema and migrations: Does SQLite migration work against an existing production database?
- Analytics integration: Does topic research use actual YouTube and Instagram analytics?
- Security: Secret exposure, credential handling, raw SQL injection risks

MANDATORY QUESTIONS TO ANSWER:
1. Can API usage logging fail silently or drop records?
2. Does SQLite migration work against an existing production.db that was created with the old schema? Look at _init_schema in database.py: does CREATE TABLE IF NOT EXISTS add missing columns to an existing table?
3. Does topic research use actual YouTube and Instagram analytics, or does Director evaluate topics in isolation? Look at engine._node_research_and_facts and director.evaluate_topic.
4. Are model names in models.yaml and model_router.py valid for Groq, OpenRouter, and OpenAI?
5. Can an unauthorized provider ever be invoked?

CODE CONTEXT:
--- production_os/router/model_router.py ---
{code['production_os/router/model_router.py']}

--- production_os/config/models.yaml ---
{code['production_os/config/models.yaml']}

--- production_os/db/database.py ---
{code['production_os/db/database.py']}

--- production_os/agents/growth.py ---
{code['production_os/agents/growth.py']}
"""
    client = OpenAI(
        api_key=settings.openai_api_key,
        base_url="https://api.openai.com/v1"
    )
    res = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.2
    )
    return res.choices[0].message.content

if __name__ == "__main__":
    out_dir = WORKSPACE_ROOT / "production_os/reviews"
    out_dir.mkdir(parents=True, exist_ok=True)
    
    print("[1/4] Running Reviewer A (OpenRouter meta-llama/llama-3.3-70b-instruct: Architecture)...")
    rev_a = run_reviewer_a()
    (out_dir / "review_a_architecture.md").write_text(rev_a, encoding="utf-8")
    print("  -> Done Reviewer A.")

    print("[2/4] Running Reviewer B (Groq openai/gpt-oss-20b: Animation & Assets)...")
    rev_b = run_reviewer_b()
    (out_dir / "review_b_animation.md").write_text(rev_b, encoding="utf-8")
    print("  -> Done Reviewer B.")

    print("[3/4] Running Reviewer C (OpenRouter qwen/qwen3.8-27b: Media & Supervisor)...")
    rev_c = run_reviewer_c()
    (out_dir / "review_c_media.md").write_text(rev_c, encoding="utf-8")
    print("  -> Done Reviewer C.")

    print("[4/4] Running Reviewer D (OpenAI gpt-4o-mini: Models & Database)...")
    rev_d = run_reviewer_d()
    (out_dir / "review_d_models.md").write_text(rev_d, encoding="utf-8")
    print("  -> Done Reviewer D.")

    print("All 4 independent reviews completed successfully!")
