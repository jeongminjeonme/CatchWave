"""Supabase database loader — upserts articles via REST API (PostgREST)."""

import os
import logging

import requests

logger = logging.getLogger(__name__)

_BASE_HEADERS: dict[str, str] = {}


def _get_headers() -> dict[str, str]:
    """Build and cache Supabase REST API headers."""
    if _BASE_HEADERS:
        return _BASE_HEADERS

    url = os.environ.get("SUPABASE_URL", "")
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")

    if not url or not key:
        raise RuntimeError("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set")

    _BASE_HEADERS["url"] = url
    _BASE_HEADERS["apikey"] = key
    _BASE_HEADERS["Authorization"] = f"Bearer {key}"
    _BASE_HEADERS["Content-Type"] = "application/json"
    _BASE_HEADERS["Prefer"] = "resolution=ignore-duplicates,return=minimal"

    return _BASE_HEADERS


def upsert_articles(articles: list[dict]) -> int:
    """Insert articles into Supabase via PostgREST, skipping duplicates by URL."""
    if not articles:
        logger.info("No articles to upsert")
        return 0

    headers = _get_headers()
    base_url = headers["url"]
    rest_url = f"{base_url}/rest/v1/articles?on_conflict=url"

    request_headers = {
        "apikey": headers["apikey"],
        "Authorization": headers["Authorization"],
        "Content-Type": headers["Content-Type"],
        "Prefer": headers["Prefer"],
    }

    inserted_count = 0

    for article in articles:
        try:
            row = {
                "title": article["title"],
                "url": article["url"],
                "source": article.get("source", "unknown"),
                "published_at": article.get("published_at"),
                "ai_summary": article.get("ai_summary") or "",
                "tags": article.get("tags", []),
                "thumbnail_url": article.get("thumbnail_url"),
            }

            resp = requests.post(rest_url, json=row, headers=request_headers, timeout=10)
            if resp.status_code >= 400:
                logger.error("DB upsert failed for '%s': %s %s",
                             article.get("title", "?"), resp.status_code, resp.text)
                continue
            inserted_count += 1

        except Exception as exc:
            logger.error("DB upsert exception for '%s': %s", article.get("title", "?"), exc)

    logger.info("Upserted %d / %d articles", inserted_count, len(articles))
    return inserted_count
