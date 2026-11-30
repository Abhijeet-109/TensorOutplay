---
name: tensor-outplay-packaging
description: Generate data-driven, platform-divergent YouTube (Shorts & Long-Form) and Instagram Reels titles, descriptions, hashtags, backend tags, cover hooks, and pinned comment triggers calibrated to Tensor Outplay's live telemetry (`yt_analytics_28d.json` & `ig_analytics_28d.json`). Always run automatically right after `tensor-outplay-thumbnail` at Stage 8 / post-render.
---

# Goal
YouTube and Instagram run on **completely different ranking mechanics**. Never copy-paste the same title, caption, or tag block across both platforms, and **NEVER copy-paste text from another project** (match the **FORMAT**, write 100% original script-grounded copy).

Always read fresh analytics (`yt_analytics.py` / `ig_analytics.py` — check `generated_at` so you never rely on stale cache!) and the project's `story/shots.json` / `Script.txt` + `config.json` + `FACTS.md` first, then save **TWO separate copy-ready files** right next to the exported video and thumbnail:
- `<export_dir>/youtube.md`
- `<export_dir>/instagram.md`

*(Do NOT write `seo_packaging.md` and do NOT add extra prose, analysis tables, or multiple title options inside `youtube.md` or `instagram.md` — keep them pure, copy-ready boxes.)*

---

## 1. Platform Mechanics (2026 Meta)

### A. YouTube Shorts & Long-Form Rules
- **Shorts Discovery:** Driven by **swipe-away rate**, **retention (>70% = strong push)**, and **comment velocity**. Zero comments stalls even high-retention Shorts!
- **Proven Channel Signals:**
  - Clean curiosity titles with concrete time/personal stakes (`"I replaced all water with energy drinks for 30 days"`, `"Earth without gravity for 5 seconds 😨"`, `"Day 11 without sleep — your brain starts eating itself"`) hit **1,200–1,450+ views** vs. **6 views** on generic `"What If You Could Never Feel Pain? | (The Deadly Truth)"`.
  - **Best Publish Slot:** `01:00 UTC` (**6:30 AM IST**) primary, `13:30 UTC` (**7:00 PM IST**) backup.
- **Strict `youtube.md` Format (exact sections, copy-ready code blocks only):**
  1. `## 🎯 TITLE (≤50 chars, single optimal title)` — **ONE** optimal title `<= 50 chars` (Long-Form `<= 60`). **ZERO `#hashtags`**, **NEVER start with `"What If..."`**, **ZERO `|` pipes**.
  2. `## 📝 DESCRIPTION (Copy-Ready)` — One code block with:
     - Hook line + 2–3 sentence summary mirroring spoken script keywords + `🔴` debate question CTA
     - `──────────────────────────────` + `⏱ TIMESTAMPS` (`00:00 ...` from actual video beats)
     - `──────────────────────────────` + `🧠 SOURCES & PHYSICS` (or `SOURCES & SCIENCE` from `FACTS.md`)
     - `──────────────────────────────` + `#shorts` + 5–7 bottom niche hashtags
  3. `## 🏷️ BACKEND TAGS (YouTube Studio)` — One code block, `<= 500 chars` (15–20 long-tail phrases + `tensor outplay`).
  4. `## 📌 PINNED COMMENT (Post immediately after upload)` — One code block with numbered/lettered options (`1. / 2. / 3.` or `A/B/C`) + `Pick ONE below 👇`.
  5. `## 📅 UPLOAD TIMING` — Primary (`01:00 UTC / 6:30 AM IST`) + Backup (`13:30 UTC / 7:00 PM IST`).

### B. Instagram Reels Rules (2026 NLP Keyword Meta)
- **Reels Discovery:** Ranked on **DM Sends per Reach (Shares)**, **Saves**, **Avg Watch Time / Replay Loops**, and **2026 NLP Keyword Search** (Instagram's AI reads natural keywords in your caption to categorize the Reel — hashtags are secondary and **strictly limited to 5 max**).
- **Strict `instagram.md` Format (exact sections, copy-ready code blocks only):**
  1. `## 🎯 REEL CAPTION (2026 NLP Keyword-Optimized + 5 Verified Tags)` — One code block with:
     - Punchy hook sentence (natural high-intent search keywords, crisp and curiosity-driven)
     - Escalating chain-reaction breakdown / payoff
     - Direct comment debate + DM share trigger (`Drop your pick below 👇`)
     - **STRICTLY MAX 5 HASHTAGS** at the bottom (e.g. `#sciencefacts #physics #space #mindblown #didyouknow`)
  2. `## 📌 FIRST COMMENT SEED` — One code block with a mind-blowing bonus fact to seed comments immediately.
  3. `## 📅 POSTING TIMING` — Primary time (`9:00 AM IST or 7:00 PM IST`) + `Cover Frame: Use <thumb_filename>.png`.
