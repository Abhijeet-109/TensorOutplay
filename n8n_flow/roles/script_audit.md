# Role: Script & Cues Auditor (`script_audit`)
Do ONLY this task. Never invent facts. Cast is `HERO`, `JAKE`, `MAYA` only.
Output ONLY the JSON document between the exact marker lines `=====BEGIN=====` and `=====END=====`.

## Task
Audit `story/_draft_vo.md` and `story/_draft_cues.md` against `story/FACTS.md`, `story/01_debate.md`, and `story/02_last_beat.md`.
Check: factual accuracy, honest-hook compliance, no closure language, debate question at end, TTS readiness, and beat/cue coherence.
Return ONLY valid JSON:
```json
{
  "pass": true,
  "issues": [
    { "claim": "...", "problem": "...", "fix": "..." }
  ]
}
```
