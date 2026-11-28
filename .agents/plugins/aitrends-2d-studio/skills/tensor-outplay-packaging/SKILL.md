---
name: tensor-outplay-packaging
description: Generate data-driven, platform-divergent YouTube (Shorts & Long-Form) and Instagram Reels titles, descriptions, hashtags, backend tags, cover hooks, and pinned comment triggers calibrated to Tensor Outplay's live telemetry (`yt_analytics_28d.json`). Always run automatically right after `tensor-outplay-thumbnail` at Stage 8 / post-render.
---

# Goal
YouTube and Instagram run on **completely different ranking mechanics**. Never copy-paste the same title, caption, or tag block across both platforms. Always read `yt_analytics_28d.json` and the project's `story/shots.json` + `config.json` + `FACTS.md` first, then generate separate, algorithm-engineered packaging for **YouTube** and **Instagram**, plus save `seo_packaging.md` right next to the exported video and thumbnail.

---

## 1. Platform Mechanics (Why They Diverge)

### A. YouTube Shorts & Long-Form Algorithm Rules (Backed by Tensor Outplay Telemetry)
- **Shorts Discovery:** ~90%+ comes from the **Shorts Feed** (swipe-away rate + loop retention + comment velocity), NOT search.
- **Proven Channel Signals (`yt_analytics_28d.json` Nov 27, 2026):**
  - Clean curiosity titles with concrete time/personal stakes (`"I replaced all water with energy drinks for 30 days"`, `"Earth without gravity for 5 seconds 😨"`, `"Day 11 without sleep — your brain starts eating itself"`) hit **1,187–1,384 views** vs. **6 views** on generic `"What If You Could Never Feel Pain? | (The Deadly Truth)"`.
  - **Best Publish Slot:** `01:00 UTC` (**6:30 AM IST**) consistently wins US evening prime-time seed pushes. Secondary slot: `13:30–16:00 UTC` (7:00–9:30 PM IST).
  - **Comment Velocity Opportunity:** Early science Shorts average high likes (`2.4–3.9%`) but near-zero comments (`0–4`) unless the ending + pinned comment explicitly trigger debate.
- **Strict YouTube Rules:**
  1. **Title (Shorts <= 48–50 chars, Long-Form <= 60 chars):**
     - **ZERO `#hashtags` in title.** Never include `#shorts` or `#science` in the title.
     - **NEVER start with `"What If..."`** and never use pipe separators (`|`).
     - Front-load the concrete time limit, bodily consequence, or first-person experiment (`5 seconds`, `30 days`, `Day 11`, `your`). Give 1 **Primary Recommended** + 2 **A/B Alternates** with exact char counts.
  2. **Description (Search & Topic-Graph Indexing):**
     - First 1–2 sentences naturally mirror spoken script keywords (reinforced by Whisper audio ASR indexing).
     - Mention the open curiosity question so comments match topic intent.
     - **Bottom only:** **3–5 niche hashtags max** (e.g. `#science #space #whatif #earth #physics`). Never over-stuff hashtags.
     - For **Long-Form**, also paste generated `chapters.txt` (`00:00 ...`) timestamps + concise cited source list from `FACTS.md`.
  3. **Backend Video Tags (`<= 500 chars` total):**
     - Target **~420–485 chars** using 12–18 high-intent long-tail search phrases, synonyms, phenomenon names, and `"tensor outplay"` brand anchor (helps build YouTube Suggested/Next-Up clustering).
  4. **Pinned First Comment (Post within 5 mins of upload):**
     - Specific A/B or survival-debate question directly tied to the final CTA so replies feed Wave 2/3 algorithmic pushes.

### B. Instagram Reels Algorithm Rules
- **Reels Discovery:** Ranked heavily on **DM Sends per Reach (Shares)**, **Saves (Bookmarks)**, **Caption Read-Time Replay Loops** (users reading a structured caption while the 45s loop keeps playing!), and **Instagram Search Keyword + 3–5 Niche Hashtag Topic Mapping**.
- **Strict Instagram Rules:**
  1. **First-Line Feed Truncation Trap (`<= 55 chars`):** Instagram truncates captions after ~55 chars before `...more`. Line 1 MUST hook curiosity or contrarian shock so viewers tap `more` and replay the Reel underneath.
  2. **Loop-Holding Micro-Breakdown:** 3 tight punchy lines (e.g. `⏱️ Second 1:`, `⏱️ Second 2:`, `⏱️ Second 3–4:`) summarizing the escalating chain reaction—easy to skim in 6 seconds while watching the loop 1.5×.
  3. **Dual Action Trigger:** Include both a **DM Share / Comment** trigger (*"Send this to someone who'd hold their breath 💀"*) and a **Save** nudge.
  4. **Hashtags (3–5 Hyper-Targeted Only, Never 30):** Pick 1 broad science tag, 2–3 exact topic tags, and 1 visual style tag (`#sciencefacts #spacefacts #physics #whatifscience #animatedscience`).
  5. **Instagram App Topics (Pick up to 3 in upload UI):** Exact recommended category tags (e.g. `Science & Tech`, `Physics`, `Space`).
  6. **Reels Cover:** Pair directly with the generated `thumb_<slug>_1080x1920.png`.

---

## 2. Output Deliverable & File Persistence
1. Save a copy-ready Markdown sheet to `<export_dir>/seo_packaging.md` alongside the final `.mp4` and thumbnail `.png`.
2. Include exact character counts for every YT title & backend tag block so the user can paste straight into YouTube Studio and Instagram without trimming or formatting fixes.
