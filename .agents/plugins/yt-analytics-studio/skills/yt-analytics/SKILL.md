---
name: yt-analytics
description: Pull live YouTube channel performance, 28-day YouTube Analytics API telemetry, and per-video YouTube Data API v3 stats via OAuth2 (`yt_analytics.py`), then present the report as structured KPI cards, comparison tables, visual charts (Mermaid/Canvas), and honest original diagnosis — never plain prose paragraphs. Use whenever the user asks for an analytics report, channel performance review, or video diagnostics.
---

# YouTube Analytics Reporting & Diagnostics Skill

## 1. Live Data Pull (Always Fresh from API)
Run the workspace analytics script first (using `BypassSandbox: true` since Google APIs require network):
```bash
python "e:\Youtube\Stick Man Story Generation\yt_analytics.py"
```
This refreshes `yt_analytics_28d.json` using the saved OAuth `token.json` (or `client_secret_*.json` / `credentials.json` if re-auth is needed) with:
- `channel`: Lifetime subscribers, lifetime views, total video count
- `analytics_28d_summary` & `analytics_28d_top_10`: Views, estimated minutes watched, average view duration (seconds), subscribers gained
- `live_all_videos`: Live Data API v3 per-video `viewCount`, `likeCount`, `commentCount`, `duration`, `published_at`, `privacy_status`, `status` (`public`, `scheduled`, `private`, `unlisted`), and `scheduled_publish_at` (when scheduled).

## 2. Anti-Hallucination & Data Integrity Rules
- **NEVER treat `scheduled`, `private`, or `unlisted` videos as "dead" or "0-view flops".** Always check `status` and `scheduled_publish_at` before judging view counts. Exclude unpublished/scheduled videos from live performance averages.
- **Independent, Non-Biased, Honest Analysis:** Never sugarcoat weak packaging or invent excuses, and never invent causes without API evidence. Clearly distinguish between:
  1. **Real-time Data API v3 stats** vs **lagging 28-day Analytics API v2 stats** (24–48h delay).
  2. **Public live Shorts** vs **Scheduled/Private uploads**.
  3. **Packaging/SEO issues** (titles, hooks, duration, hashtags) vs **Cold-start algorithm mechanics**.

## 3. Mandatory Visual Presentation Format (Never Plain Paragraphs!)
Every analytics response MUST present the real API numbers in:
1. **KPI Summary Cards / Grid** (Subscribers, Lifetime Views, 28-Day Views, Avg View Duration, Watch Minutes, Subs Gained).
2. **Visual Chart** (`mermaid` `xychart-beta` bar/line chart OR an interactive HTML Canvas dashboard artifact via `generative_ui` / markdown artifact when deep multi-metric inspection helps).
3. **Full Per-Video Performance Table** (Video Title, Status/Visibility, Format/Duration, Published/Scheduled Date in IST & UTC, Live Views, Likes, Comments, Like Rate %, and 28d Avg View Duration where available).
4. **Honest, Original Data-Backed Diagnosis & Next Actions:**
   - Pinpoint exact retention/packaging/SEO bottlenecks (3s hook, title CTR, hashtag placement, duration vs completion rate, upload window) directly from the observed numbers and recommend concrete, actionable fixes.
