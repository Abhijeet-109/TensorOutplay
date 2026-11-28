#!/usr/bin/env python3
"""Fetch Instagram Business Account profile stats, 28-day account insights, and last 15 posts/Reels insights via Graph API v27.0."""
import datetime
import json
import os
import sys
import requests
from dotenv import load_dotenv

BASE_URL = "https://graph.facebook.com/v27.0"
ROOT = os.path.dirname(os.path.abspath(__file__))
WORKSPACE_ROOT = os.path.abspath(os.path.join(ROOT, "..", "..", "..", "..")) if ".agents" in ROOT else ROOT
ENV_PATH = os.path.join(WORKSPACE_ROOT, ".env")
OUT_PATH = os.path.join(WORKSPACE_ROOT, "ig_analytics_28d.json")


def graph_get(path, token, params=None):
    headers = {"Authorization": f"Bearer {token}"}
    try:
        resp = requests.get(f"{BASE_URL}/{path.lstrip('/')}", params=params or {}, headers=headers, timeout=25)
    except requests.exceptions.RequestException as exc:
        raise RuntimeError(f"Network error on /{path.lstrip('/')}: {type(exc).__name__}") from None
    try:
        data = resp.json()
    except Exception:
        resp.raise_for_status()
        raise
    if not resp.ok or "error" in data:
        err = data.get("error", {})
        raise RuntimeError(f"Graph API error ({resp.status_code}) on /{path.lstrip('/')}: {err.get('message', data)}")
    return data


def resolve_ig_account(token, target_username="tensoroutplay", env_ig_id=""):
    # 1. Direct environment variable lookup if provided
    if env_ig_id:
        try:
            prof = graph_get(f"/{env_ig_id}", token, {
                "fields": "id,username,name,followers_count,follows_count,media_count"
            })
            return {"page": {"id": None, "name": "direct_ig_id"}, "profile": prof}, []
        except Exception as e:
            pass

    # 2. Check System User assigned instagram accounts
    try:
        me = graph_get("/me", token, {"fields": "id,name"})
        assigned = graph_get(f"/{me.get('id')}/assigned_instagram_accounts", token)
        for acc in assigned.get("data", []):
            ig_id = acc.get("id")
            if ig_id:
                prof = graph_get(f"/{ig_id}", token, {
                    "fields": "id,username,name,followers_count,follows_count,media_count"
                })
                return {"page": {"id": None, "name": f"system_user:{me.get('name')}"}, "profile": prof}, []
    except Exception:
        pass

    # 3. Check Facebook Pages /me/accounts
    try:
        pages_data = graph_get("/me/accounts", token, {"fields": "id,name,instagram_business_account"})
        pages = pages_data.get("data", [])
    except Exception:
        pages = []

    candidates = []
    for p in pages:
        ig_ref = p.get("instagram_business_account")
        if not ig_ref or not ig_ref.get("id"):
            continue
        ig_id = ig_ref["id"]
        try:
            prof = graph_get(f"/{ig_id}", token, {
                "fields": "id,username,name,followers_count,follows_count,media_count"
            })
            candidates.append({"page": {"id": p.get("id"), "name": p.get("name")}, "profile": prof})
            if (prof.get("username") or "").lower().lstrip("@") == target_username.lower().lstrip("@"):
                return candidates[-1], pages
        except Exception:
            continue

    if candidates:
        return candidates[0], pages

    me = graph_get("/me", token, {"fields": "id,name"})
    raise RuntimeError(
        f"Unable to find Instagram Business account linked to '{me.get('name')}' ({me.get('id')}). "
        f"Ensure @{target_username} is assigned to this user/app in Meta Business Suite."
    )


def fetch_account_insights_28d(ig_id, token):
    now = datetime.datetime.now(datetime.timezone.utc)
    since = int((now - datetime.timedelta(days=28)).timestamp())
    until = int(now.timestamp())
    metrics = ["reach", "accounts_engaged", "profile_views"]
    results = {}
    errors = {}

    try:
        raw = graph_get(f"/{ig_id}/insights", token, {
            "metric": ",".join(metrics),
            "period": "day",
            "metric_type": "total_value",
            "since": since,
            "until": until,
        })
        for item in raw.get("data", []):
            tv = item.get("total_value", {})
            results[item["name"]] = tv.get("value") if isinstance(tv, dict) else tv
    except Exception as batch_err:
        errors["batch"] = str(batch_err)
        for m in metrics:
            try:
                raw = graph_get(f"/{ig_id}/insights", token, {
                    "metric": m,
                    "period": "day",
                    "metric_type": "total_value",
                    "since": since,
                    "until": until,
                })
                for item in raw.get("data", []):
                    tv = item.get("total_value", {})
                    results[item["name"]] = tv.get("value") if isinstance(tv, dict) else tv
            except Exception as e:
                errors[m] = str(e)

    return {
        "window_28d": {
            "since_utc": datetime.datetime.fromtimestamp(since, datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "until_utc": datetime.datetime.fromtimestamp(until, datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        },
        "metrics": results,
        "errors": errors,
    }


def fetch_media_insights(media_id, media_type, product_type, token):
    # In Graph API v27.0 for Reels:
    # metrics: views, reach, saved, likes, comments, shares, total_interactions, ig_reels_avg_watch_time
    metrics = ["views", "reach", "saved", "likes", "comments", "shares", "total_interactions", "ig_reels_avg_watch_time"]
    parsed = {}
    notes = []

    try:
        raw = graph_get(f"/{media_id}/insights", token, {"metric": ",".join(metrics)})
        for item in raw.get("data", []):
            vals = item.get("values") or []
            parsed[item["name"]] = vals[0].get("value") if vals else None
    except Exception as first_err:
        notes.append(str(first_err))
        # Fallback metric by metric
        for m in metrics:
            try:
                raw = graph_get(f"/{media_id}/insights", token, {"metric": m})
                for item in raw.get("data", []):
                    vals = item.get("values") or []
                    parsed[item["name"]] = vals[0].get("value") if vals else None
            except Exception as me:
                notes.append(f"{m}: {me}")

    return parsed, notes


def get_tokens():
    load_dotenv(ENV_PATH)
    tokens = []
    for var in ["ACCESS_TOKEN_FOR_IG", "IG_ACCESS_TOKEN"]:
        val = (os.getenv(var) or "").strip()
        if val and val not in [t[1] for t in tokens]:
            tokens.append((var, val))
    return tokens


def main():
    tokens = get_tokens()
    if not tokens:
        print(f"ERROR: No tokens found (checked ACCESS_TOKEN_FOR_IG and IG_ACCESS_TOKEN) in {ENV_PATH}", file=sys.stderr)
        sys.exit(1)

    load_dotenv(ENV_PATH)
    env_ig_id = (os.getenv("IG_USER_ID") or "").strip()
    resolved = None
    active_token = None
    active_var = None

    for var_name, tok in tokens:
        try:
            res, _ = resolve_ig_account(tok, target_username="tensoroutplay", env_ig_id=env_ig_id)
            resolved = res
            active_token = tok
            active_var = var_name
            print(f"[+] Successfully authenticated and resolved account via {var_name}")
            break
        except Exception as exc:
            pass

    if not resolved:
        print("[-] Could not resolve Instagram Business account with any available token.", file=sys.stderr)
        sys.exit(1)

    token = active_token
    prof = resolved["profile"]
    page = resolved["page"]
    ig_id = prof["id"]

    insights_28d = fetch_account_insights_28d(ig_id, token)

    media_resp = graph_get(f"/{ig_id}/media", token, {
        "fields": "id,caption,media_type,media_product_type,timestamp,permalink,like_count,comments_count",
        "limit": 15,
    })
    posts = []
    for m in media_resp.get("data", []):
        ins, notes = fetch_media_insights(m["id"], m.get("media_type"), m.get("media_product_type"), token)
        avg_watch_ms = ins.get("ig_reels_avg_watch_time")
        avg_watch_sec = round(avg_watch_ms / 1000.0, 2) if avg_watch_ms else None

        posts.append({
            "id": m["id"],
            "timestamp": m.get("timestamp", ""),
            "media_type": m.get("media_type", ""),
            "media_product_type": m.get("media_product_type", ""),
            "permalink": m.get("permalink", ""),
            "caption": (m.get("caption") or "").strip(),
            "views": ins.get("views"),
            "reach": ins.get("reach"),
            "likes": ins.get("likes") if ins.get("likes") is not None else m.get("like_count"),
            "comments": ins.get("comments") if ins.get("comments") is not None else m.get("comments_count"),
            "saved": ins.get("saved"),
            "shares": ins.get("shares"),
            "total_interactions": ins.get("total_interactions"),
            "avg_watch_time_sec": avg_watch_sec,
            "insight_notes": notes if notes else None,
        })

    payload = {
        "generated_at": datetime.datetime.now().strftime("%Y-%m-%dT%H:%M:%S"),
        "graph_api_version": "v27.0",
        "auth_source": active_var,
        "facebook_page": page,
        "account": {
            "id": ig_id,
            "username": prof.get("username", ""),
            "name": prof.get("name", ""),
            "followers_count": prof.get("followers_count", 0),
            "follows_count": prof.get("follows_count", 0),
            "media_count": prof.get("media_count", 0),
        },
        "insights_28d": insights_28d,
        "recent_media": posts,
    }
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)

    acc = payload["account"]
    m28 = insights_28d["metrics"]
    print(f"\n=======================================================")
    print(f"ACCOUNT: @{acc['username']} (ID: {ig_id})")
    print(f"STATS: Followers: {acc['followers_count']} | Following: {acc['follows_count']} | Media Count: {acc['media_count']}")
    print(f"28D INSIGHTS: Reach: {m28.get('reach')} | Engaged: {m28.get('accounts_engaged')} | Profile Views: {m28.get('profile_views')}")
    print(f"SAVED TELEMETRY -> {OUT_PATH}")
    print(f"=======================================================\n")
    print("RECENT REELS / POSTS PERFORMANCE:")
    for idx, p in enumerate(posts, 1):
        cap1 = p["caption"].splitlines()[0][:50] if p["caption"] else "(no caption)"
        print(f"  {idx:2d}. [{p['media_product_type'] or p['media_type']}] {p['timestamp'][:10]} | Views: {p['views']} | Reach: {p['reach']} | Likes: {p['likes']} | Comments: {p['comments']} | Saves: {p['saved']} | Shares: {p['shares']} | Watch: {p['avg_watch_time_sec']}s")
        print(f"      Hook: \"{cap1}\"")


if __name__ == "__main__":
    main()
