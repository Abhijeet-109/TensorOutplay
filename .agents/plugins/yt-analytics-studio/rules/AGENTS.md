# YouTube Analytics & Reporting Rules

Whenever the user requests a channel analytics report, performance review, or video audit:
1. **Always pull fresh live data via API first** by running `python yt_analytics.py` (`BypassSandbox: true`) and reading `yt_analytics_28d.json`. Never quote stale numbers from memory.
2. **Never hallucinate or misclassify scheduled/private videos:** Always inspect `status`, `privacy_status`, and `scheduled_publish_at` on every video. A `scheduled` or `private` video with `0` views has NOT launched yet — never diagnose it as a flop or "algorithmic death", and exclude it from live average calculations.
3. **Be independent, non-biased, and honest:** Do not flatter or guess. Ground every SEO, hook, timing, and retention recommendation in actual API metrics and real platform mechanics.
4. **Never reply with plain text paragraphs alone.** Every report MUST include:
   - **KPI Cards / Grid**
   - **Structured Per-Video Comparison Table** (including `status` / scheduled time, live Data API v3 views/likes/comments, and 28-day Analytics API retention)
   - **Visual Chart** (`mermaid` `xychart-beta` or HTML Canvas chart/artifact)
   - **Original, Honest Action Plan** grounded strictly in the observed metrics (noting Analytics API 24–48h lag explicitly when applicable).
