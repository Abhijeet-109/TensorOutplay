#!/usr/bin/env python3
"""Fetch live YouTube Data API v3 channel/video stats + YouTube Analytics API v2 (28d) via OAuth2."""
import datetime
import glob
import json
import os
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build

SCOPES = [
    "https://www.googleapis.com/auth/yt-analytics.readonly",
    "https://www.googleapis.com/auth/youtube.readonly",
]

ROOT = os.path.dirname(os.path.abspath(__file__))
# Allow running from plugin/skill scripts/ folder while keeping credentials/token in workspace root
WORKSPACE_ROOT = os.path.abspath(os.path.join(ROOT, "..", "..", "..", "..")) if ".agents" in ROOT else ROOT
CREDS_PATH = os.path.join(WORKSPACE_ROOT, "credentials.json")
TOKEN_PATH = os.path.join(WORKSPACE_ROOT, "token.json")


def get_credentials():
    creds = None
    if os.path.exists(TOKEN_PATH):
        creds = Credentials.from_authorized_user_file(TOKEN_PATH, SCOPES)
    if not creds or not creds.valid:
        refreshed = False
        if creds and creds.expired and creds.refresh_token:
            try:
                creds.refresh(Request())
                refreshed = True
            except Exception as e:
                print(f"Token refresh failed ({e}); launching browser OAuth login...")
        if not refreshed:
            creds_file = CREDS_PATH
            if not os.path.exists(creds_file):
                matches = sorted(glob.glob(os.path.join(WORKSPACE_ROOT, "client_secret_*.json")))
                if not matches:
                    raise FileNotFoundError(f"Missing {CREDS_PATH} or client_secret_*.json in {WORKSPACE_ROOT}")
                creds_file = matches[0]
            flow = InstalledAppFlow.from_client_secrets_file(creds_file, SCOPES)
            creds = flow.run_local_server(port=0)
        with open(TOKEN_PATH, "w", encoding="utf-8") as f:
            f.write(creds.to_json())
    return creds


def fetch_all_uploads(youtube, uploads_playlist_id):
    video_ids = []
    req = youtube.playlistItems().list(part="contentDetails", playlistId=uploads_playlist_id, maxResults=50)
    while req:
        resp = req.execute()
        for it in resp.get("items", []):
            video_ids.append(it["contentDetails"]["videoId"])
        req = youtube.playlistItems().list_next(req, resp)
    if not video_ids:
        return []

    videos = []
    for i in range(0, len(video_ids), 50):
        chunk = video_ids[i:i + 50]
        v_resp = youtube.videos().list(part="snippet,statistics,contentDetails,status", id=",".join(chunk)).execute()
        for v in v_resp.get("items", []):
            st = v.get("statistics", {})
            sn = v.get("snippet", {})
            cd = v.get("contentDetails", {})
            status = v.get("status", {})
            privacy = status.get("privacyStatus", "public")
            publish_at = status.get("publishAt", None)  # Set only for scheduled videos
            entry = {
                "video_id": v["id"],
                "title": sn.get("title", ""),
                "published_at": sn.get("publishedAt", ""),
                "duration": cd.get("duration", ""),
                "views": int(st.get("viewCount", 0)),
                "likes": int(st.get("likeCount", 0)),
                "comments": int(st.get("commentCount", 0)),
                "privacy_status": privacy,
            }
            # Detect scheduled videos: privacy is "private" with a future publishAt
            if publish_at:
                entry["scheduled_publish_at"] = publish_at
                entry["status"] = "scheduled"
            elif privacy == "private":
                entry["status"] = "private"
            elif privacy == "unlisted":
                entry["status"] = "unlisted"
            else:
                entry["status"] = "public"
            videos.append(entry)
    videos.sort(key=lambda x: x["views"], reverse=True)
    return videos


def main():
    creds = get_credentials()
    yt_analytics = build("youtubeAnalytics", "v2", credentials=creds)
    youtube = build("youtube", "v3", credentials=creds)

    end_date = datetime.date.today()
    start_date = end_date - datetime.timedelta(days=28)
    s_str, e_str = start_date.isoformat(), end_date.isoformat()

    # 1. Channel info + uploads playlist
    ch_resp = youtube.channels().list(part="snippet,statistics,contentDetails", mine=True).execute()
    ch_items = ch_resp.get("items", [])
    channel_info = {}
    all_videos = []
    if ch_items:
        ch = ch_items[0]
        stats = ch.get("statistics", {})
        uploads_id = ch.get("contentDetails", {}).get("relatedPlaylists", {}).get("uploads")
        channel_info = {
            "id": ch["id"],
            "title": ch["snippet"]["title"],
            "subscribers": int(stats.get("subscriberCount", 0)),
            "lifetime_views": int(stats.get("viewCount", 0)),
            "video_count": int(stats.get("videoCount", 0)),
        }
        if uploads_id:
            all_videos = fetch_all_uploads(youtube, uploads_id)

    # 2. Last 28 days Analytics API summary
    summary = yt_analytics.reports().query(
        ids="channel==MINE",
        startDate=s_str,
        endDate=e_str,
        metrics="views,estimatedMinutesWatched,averageViewDuration,subscribersGained",
    ).execute()
    rows = summary.get("rows", [])

    # 3. Last 28 days Analytics API top 10 videos
    top_resp = yt_analytics.reports().query(
        ids="channel==MINE",
        startDate=s_str,
        endDate=e_str,
        dimensions="video",
        metrics="views,estimatedMinutesWatched,averageViewDuration,subscribersGained",
        sort="-views",
        maxResults=10,
    ).execute()
    top_rows = top_resp.get("rows", [])
    title_map = {v["video_id"]: v["title"] for v in all_videos}

    payload = {
        "generated_at": datetime.datetime.now().isoformat(timespec="seconds"),
        "channel": channel_info,
        "window_28d": {"start": s_str, "end": e_str},
        "analytics_28d_summary": {
            "views": rows[0][0],
            "estimated_minutes_watched": rows[0][1],
            "average_view_duration_sec": rows[0][2],
            "subscribers_gained": rows[0][3],
        } if rows else None,
        "analytics_28d_top_10": [
            {
                "video_id": r[0],
                "title": title_map.get(r[0], r[0]),
                "views": r[1],
                "estimated_minutes_watched": r[2],
                "average_view_duration_sec": r[3],
                "subscribers_gained": r[4],
            }
            for r in top_rows
        ],
        "live_all_videos": all_videos,
    }

    out_json = os.path.join(WORKSPACE_ROOT, "yt_analytics_28d.json")
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)

    print(f"CHANNEL: {channel_info.get('title')} ({channel_info.get('id')})")
    print(f"LIFETIME: subs={channel_info.get('subscribers')} views={channel_info.get('lifetime_views')} videos={channel_info.get('video_count')}")
    if rows:
        print(f"28D_ANALYTICS: views={rows[0][0]} mins={rows[0][1]} avg_sec={rows[0][2]} subs_gained={rows[0][3]}")
    print(f"LIVE_VIDEOS: {len(all_videos)} video(s) fetched -> {out_json}")


if __name__ == "__main__":
    main()
