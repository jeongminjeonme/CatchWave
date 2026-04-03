"""Backfill empty ai_summary and tags for existing articles in Supabase.

Usage:
    cd crawler/
    python backfill_summaries.py

This script:
1. Fetches all articles where ai_summary is empty or null.
2. Calls Gemini Flash to generate summaries and tags for each.
3. PATCHes each article in Supabase with the new data.
4. Respects the 15 RPM rate limit (5-second sleep between calls).
"""

import logging
import os
import sys
import time
from pathlib import Path

from dotenv import load_dotenv

# Load .env.local from project root (one level up from crawler/)
_env_path = Path(__file__).resolve().parent.parent / ".env.local"
load_dotenv(dotenv_path=_env_path)

import requests
from summarizer import summarize_article, _configure_gemini, API_CALL_INTERVAL

# ---------------------------------------------------------------------------
# Logging setup
# ---------------------------------------------------------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
    handlers=[logging.StreamHandler(open(sys.stdout.fileno(), mode='w', encoding='utf-8', buffering=1))],
)
logger = logging.getLogger("backfill")


def _get_headers() -> dict[str, str]:
    """Build Supabase REST API headers (same pattern as db.py)."""
    url = os.environ.get("SUPABASE_URL", "")
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")

    if not url or not key:
        raise RuntimeError("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set")

    return {
        "base_url": url,
        "apikey": key,
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json",
    }


def fetch_articles_without_summary() -> list[dict]:
    """GET articles where ai_summary is null or empty string."""
    headers = _get_headers()
    base_url = headers.pop("base_url")

    # PostgREST filter: ai_summary is null OR ai_summary equals empty string
    url = (
        f"{base_url}/rest/v1/articles"
        f"?select=id,title,url"
        f"&or=(ai_summary.is.null,ai_summary.eq.)"
        f"&order=id.asc"
    )

    articles = []
    offset = 0
    page_size = 1000

    while True:
        paged_url = f"{url}&offset={offset}&limit={page_size}"
        resp = requests.get(paged_url, headers=headers, timeout=15)

        if resp.status_code >= 400:
            logger.error("Failed to fetch articles: %s %s", resp.status_code, resp.text)
            break

        page = resp.json()
        if not page:
            break

        articles.extend(page)
        logger.info("Fetched %d articles (offset=%d)", len(page), offset)

        if len(page) < page_size:
            break
        offset += page_size

    return articles


def patch_article(article_id: int, ai_summary: str, tags: list[str]) -> bool:
    """PATCH a single article with new ai_summary and tags."""
    headers = _get_headers()
    base_url = headers.pop("base_url")

    url = f"{base_url}/rest/v1/articles?id=eq.{article_id}"
    body = {"ai_summary": ai_summary, "tags": tags}

    resp = requests.patch(url, json=body, headers=headers, timeout=10)

    if resp.status_code >= 400:
        logger.error(
            "PATCH failed for article id=%d: %s %s",
            article_id, resp.status_code, resp.text,
        )
        return False

    return True


def main():
    logger.info("=" * 60)
    logger.info("Backfill: fetching articles without summaries...")
    logger.info("=" * 60)

    articles = fetch_articles_without_summary()

    if not articles:
        logger.info("No articles need backfilling. All done!")
        return

    logger.info("Found %d articles to backfill", len(articles))

    # Configure Gemini once before the loop
    _configure_gemini()

    success_count = 0
    fail_count = 0
    total = len(articles)

    for idx, article in enumerate(articles):
        article_id = article["id"]
        title = article["title"]
        url = article["url"]

        logger.info("[%d/%d] Summarizing: %s", idx + 1, total, title[:80])

        result = summarize_article(title, url)

        if result:
            ai_summary = result["ai_summary"]
            tags = result["tags"]

            ok = patch_article(article_id, ai_summary, tags)
            if ok:
                success_count += 1
                logger.info("  -> PATCHED (tags: %s)", tags)
            else:
                fail_count += 1
                logger.error("  -> Summarized but PATCH failed")
        else:
            fail_count += 1
            logger.warning("  -> Summarization failed, skipping")

        # Rate limit: 15 RPM = 1 call per 4s, use 5s for safety
        if idx < total - 1:
            logger.info("  -> Sleeping %ds for rate limit...", API_CALL_INTERVAL)
            time.sleep(API_CALL_INTERVAL)

    logger.info("=" * 60)
    logger.info("Backfill complete: %d success, %d failed, %d total",
                success_count, fail_count, total)
    logger.info("=" * 60)


if __name__ == "__main__":
    main()
