---
name: tensor-outplay-packaging
description: Generate data-driven, platform-divergent YouTube (Shorts & Long-Form) and Instagram Reels titles, descriptions, hashtags, backend tags, cover hooks, and pinned comment triggers calibrated to Tensor Outplay's live telemetry (`yt_analytics_28d.json` & `ig_analytics_28d.json`) and live 2026 web-verified SEO meta. Always run automatically right after `tensor-outplay-thumbnail` at Stage 8 / post-render.
---

# Goal
YouTube and Instagram run on **completely different ranking mechanics**. Never copy-paste the same title, caption, or tag block across both platforms, and **NEVER invent/self-make hashtags or rely on stale meta**.

Before writing `<export_dir>/youtube.md` and `<export_dir>/instagram.md`:
1. **Live Telemetry:** Check `yt_analytics_28d.json` & `ig_analytics_28d.json` (`generated_at` timestamp — run `yt_analytics.py` / `ig_analytics.py` if stale).
2. **Live 2026 Meta & Tag Verification:** Use `search_web` when entering a new sub-niche to verify current high-intent hashtags and search keywords (never use dead spam tags like `#fyp`, `#foryou`, `#viral`).
3. **Script & Timing Grounding:** Read `story/shots.json`, `story/VO_SCRIPT.md`, and `story/FACTS.md`.
4. **Risk Evaluation Gate (MANDATORY before saving):**
   - YouTube Title `40–50` chars, frontloaded primary keyword + personal/emotional stakes, ZERO `#hashtags`, NEVER start with `"What If..."`, ZERO `|`, ZERO abstract jargon (`"Grids Fry"`).
   - YouTube Description Line 1 **strictly correlates with & mirrors** the Title's primary keyword.
   - YouTube Hashtags: **2–4 targeted lowercase hashtags max** (`#shorts` + 2–3 niche/story tags).
   - YouTube Backend Tags: **15–20 verified high-intent phrases + `tensor outplay`** packing **`420–490` of `500` chars** (lowercase, zero spam).
   - Instagram Line 1 `< 100` chars (visible before `...more`) with natural NLP search keywords.
   - Instagram Caption includes **DM Send Trigger** (`"Send this to..."`) + **Comment Debate CTA** + **strictly 3–5 verified lowercase hashtags** (NEVER `#shorts`, `#fyp`, `#viral`).
   - Primary Upload Window: **`00:30–01:00 UTC` (`06:00–06:30 AM IST`)** on YouTube (`18:00–18:30 IST` secondary); **1 Reel/24h** on Instagram (`06:30 AM IST` or `7:00 PM IST`) for `<100`-follower accounts.
5. **Timed Closed Captions (`captions.srt`):** Always export `<export_dir>/captions.srt` via `python tools/export_srt.py --project <proj> --out <export_dir>/captions.srt` (from `timeline/words.json`) so YouTube Search indexes every spoken word without burning text onto the video. Remind the uploader to set `Video language = English` and upload `captions.srt` under `YouTube Studio → Languages → Subtitles → Upload file (With timing)`.

*(Always export **both** `<export_dir>/youtube.md` and `<export_dir>/instagram.md` matching these exact section headers — never merge into `PACKAGING.md` or `seo_packaging.md`, and do NOT add extra prose outside the copy-ready boxes.)*

---

## 1. Strict `youtube.md` Format (Copy-Ready Code Blocks Only)
1. `## 🎯 TITLE (≤50 chars, single optimal title)` — **ONE** optimal title (`40–50 chars`), **ZERO `#hashtags`**, **NEVER start with `"What If..."`**, **ZERO `|` pipes**.
2. `## 📝 DESCRIPTION (Copy-Ready)` — One code block with:
   - Hook sentence **directly correlating to the Title's primary keyword** + 2-sentence story stakes + `🔴` debate question CTA
   - `──────────────────────────────` + `⏱ TIMESTAMPS` (`00:00 ...` from actual `shots.json` beats)
   - `──────────────────────────────` + `🎭 STORY & FORMAT` (or `🧠 SOURCES & SCIENCE` from `FACTS.md`, including fictional disclosure if fictional dilemma)
   - `──────────────────────────────` + **2–4 targeted lowercase hashtags** (`#shorts` + 2–3 verified niche/topic tags)
3. `## 🏷️ BACKEND TAGS (YouTube Studio)` — One code block, **15–20 verified phrases + `tensor outplay`** (`420–490` / `500` chars, lowercase).
4. `## 📌 PINNED COMMENT (Post immediately after upload)` — One code block with numbered/lettered options (`1 / 2` or `A / B`) + `Pick ONE below 👇`.
5. `## 📅 UPLOAD TIMING` — Primary (`01:00 UTC / 6:30 AM IST` + Category: `Entertainment` or `Science & Technology`) + Backup (`13:30 UTC / 7:00 PM IST`).

---

## 2. Strict `instagram.md` Format (2026 NLP Keyword Meta)
1. `## 🎯 REEL CAPTION (2026 NLP Keyword-Optimized + ≤5 Verified Tags)` — One code block with:
   - Line 1 (`< 100 chars`): Scroll-stopping hook with natural search keywords
   - 2–3 crisp story-stakes / payoff lines
   - Direct **DM Send Trigger** (`Send this to...`) + **Comment Debate CTA**
   - **STRICTLY 3–5 VERIFIED LOWERCASE HASHTAGS** at the bottom (NO `#shorts`, NO `#fyp`, NO `#viral`)
2. `## 📘 FACEBOOK REEL (Meta Business Suite)` — Two copy-ready boxes inside `instagram.md` (no separate `facebook.md`):
   - **Text:** `1–2` punchy sentences + share/tag CTA + `3` lowercase tags (`#animation #comedy #reels`).
   - **Tags:** `8–12` comma-separated verified search keywords for the Meta Business Suite `Tags` field.
3. `## 📌 FIRST COMMENT SEED` — One code block with a sharp comment-baiting follow-up.
4. `## 📅 POSTING TIMING` — Primary time (`6:30 AM IST` or `7:00 PM IST`, 1 Reel/24h cadence) + `Cover Frame: Use <thumb_filename>.png`.
