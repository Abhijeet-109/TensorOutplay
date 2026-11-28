---
name: ig-analytics
description: Pull live Instagram Business performance, 28-day account insights (reach, engaged accounts, profile views), and per-Reel telemetry (views, reach, likes, comments, saves, shares, and avg watch time) via Meta Graph API v27.0 (`ig_analytics.py`). Present the report with KPI cards, comparison tables, and honest algorithmic diagnosis. Use whenever the user asks for Instagram analytics, IG reach diagnosis, or Reel performance stats.
---

# Instagram Analytics Reporting & Diagnostics Skill

## 1. Live Data Pull (Meta Graph API v27.0)
Run the workspace analytics script with `BypassSandbox: true` (requires network):
```bash
python "e:\Youtube\Stick Man Story Generation\ig_analytics.py"
```
This queries Meta Graph API v27.0 using the long-lived System User token `ACCESS_TOKEN_FOR_IG` and resolves `@tensoroutplay` (`ID: 17841428340097502`), refreshing `ig_analytics_28d.json` with:
- `account`: ID, username, followers_count, follows_count, media_count
- `insights_28d`: 28-day total_value metrics (`reach`, `accounts_engaged`, `profile_views`)
- `recent_media`: Last 15 Reels with `views`, `reach`, `likes`, `comments`, `saved`, `shares`, `total_interactions`, `avg_watch_time_sec`, `caption`, and `permalink`.

## 2. Instagram Algorithm Core Diagnostic Rules
1. **The Share-to-Reach Ratio (DM Shares):**
   - The primary metric Instagram uses to push Reels beyond the initial seed batch (~100–150 accounts) to Explore and cold feeds is **Sends/Shares per Reach via DM**. Always calculate and report `shares / reach * 100%`.
2. **First-Line Truncation & `#shorts` Ban:**
   - Instagram captions truncate at ~100 characters. NEVER include `#shorts`, YouTube links, or bloated hashtags in line 1.
3. **Average Watch Time vs. Completion Rate:**
   - Contrast `avg_watch_time_sec` against total video duration. A completion rate <40% on an unshared Reel causes Instagram distribution to stall.
4. **Keyword & Topic Indexing:**
   - Verify that captions include semantic keywords matching Instagram's search index and recommended topics.

## 3. Mandatory Reporting Structure
Always format the response with:
1. **KPI Cards** (Total Reach, Accounts Engaged, Profile Views, Followers, Media Count).
2. **Reels Performance Table** (Date, Title/Hook, Views, Reach, Likes, Saves, Shares, Avg Watch Time).
3. **Cross-Platform Delta** (Comparing performance against YouTube Shorts telemetry in `yt_analytics_28d.json`).
4. **Actionable Algorithmic Prescriptions** (Caption hooks, DM prompts, and keyword adjustments).
