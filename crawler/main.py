"""CatchWave Crawler — main entry point.

Orchestrates: collect from all sources -> normalize URLs -> deduplicate
-> summarize with Gemini Flash -> load to Supabase.
"""

import logging
import os
import sys
from datetime import datetime
from pathlib import Path

from dotenv import load_dotenv

# Load .env.local from project root (one level up from crawler/)
_env_path = Path(__file__).resolve().parent.parent / ".env.local"
load_dotenv(dotenv_path=_env_path)

from utils import normalize_url
from sources.naver_news import fetch_naver_news
from sources.rss_feeds import fetch_rss_feeds
from summarizer import summarize_articles, summarize_article, _configure_gemini, API_CALL_INTERVAL
from db import upsert_articles

import requests
import time

# ---------------------------------------------------------------------------
# Logging setup
# ---------------------------------------------------------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
    handlers=[logging.StreamHandler(open(sys.stdout.fileno(), mode='w', encoding='utf-8', buffering=1))],
)
logger = logging.getLogger("catchwave")


def collect_articles() -> list[dict]:
    """Gather articles from all configured sources."""
    all_articles: list[dict] = []

    # --- Naver News Search API ---
    try:
        naver = fetch_naver_news()
        logger.info("Naver: collected %d articles", len(naver))
        all_articles.extend(naver)
    except Exception as exc:
        logger.error("Naver source failed: %s", exc)

    # --- RSS Feeds ---
    try:
        rss = fetch_rss_feeds()
        logger.info("RSS: collected %d articles", len(rss))
        all_articles.extend(rss)
    except Exception as exc:
        logger.error("RSS source failed: %s", exc)

    return all_articles


def normalize_and_deduplicate(articles: list[dict]) -> list[dict]:
    """Normalize URLs and remove duplicates (keep first occurrence)."""
    seen_urls: set[str] = set()
    unique: list[dict] = []

    for article in articles:
        normalized = normalize_url(article["url"])
        article["url"] = normalized

        if normalized in seen_urls:
            continue

        seen_urls.add(normalized)
        unique.append(article)

    logger.info("Deduplication: %d -> %d articles", len(articles), len(unique))
    return unique


def main():
    start = datetime.now()
    logger.info("=" * 60)
    logger.info("CatchWave Crawler started at %s", start.isoformat())
    logger.info("=" * 60)

    # Step 1: Collect from all sources
    articles = collect_articles()
    if not articles:
        logger.warning("No articles collected from any source — exiting")
        return

    # Step 2: Normalize URLs and deduplicate
    articles = normalize_and_deduplicate(articles)
    if not articles:
        logger.warning("No articles after deduplication — exiting")
        return

    # Step 3: Summarize with Gemini Flash
    try:
        articles = summarize_articles(articles)
        logger.info("Summarization complete for %d articles", len(articles))
    except Exception as exc:
        logger.error("Summarization pipeline failed: %s", exc)
        logger.info("Proceeding to DB insert without summaries")
        for a in articles:
            a.setdefault("ai_summary", None)
            a.setdefault("tags", [])

    # Step 4: Load to Supabase
    try:
        count = upsert_articles(articles)
        logger.info("Database: %d articles upserted", count)
    except Exception as exc:
        logger.error("Database load failed: %s", exc)

    # Step 5: Backfill existing articles without summaries (use remaining daily quota)
    backfill_existing_articles(new_article_count=len(articles))

    elapsed = datetime.now() - start
    logger.info("=" * 60)
    logger.info("CatchWave Crawler finished in %s", elapsed)
    logger.info("=" * 60)


def backfill_existing_articles(new_article_count: int = 0):
    """Backfill ai_summary for existing articles using remaining Gemini daily quota.

    Gemini 2.5 Flash free tier: 20 requests/day.
    We use whatever quota remains after summarizing new articles.
    """
    DAILY_LIMIT = 20
    remaining = max(0, DAILY_LIMIT - new_article_count)

    if remaining <= 0:
        logger.info("Backfill: no remaining Gemini quota today (used %d/%d)", new_article_count, DAILY_LIMIT)
        return

    logger.info("Backfill: %d Gemini calls remaining, fetching unsummarized articles...", remaining)

    # Fetch articles without summary via Supabase REST API
    base_url = os.environ.get("SUPABASE_URL", "")
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")
    if not base_url or not key:
        logger.error("Backfill: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not set")
        return

    headers = {
        "apikey": key,
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json",
    }

    url = (
        f"{base_url}/rest/v1/articles"
        f"?select=id,title,url"
        f"&or=(ai_summary.is.null,ai_summary.eq.)"
        f"&order=published_at.desc"
        f"&limit={remaining}"
    )

    try:
        resp = requests.get(url, headers=headers, timeout=15)
        if resp.status_code >= 400:
            logger.error("Backfill: fetch failed %s %s", resp.status_code, resp.text)
            return
        articles = resp.json()
    except Exception as exc:
        logger.error("Backfill: fetch error: %s", exc)
        return

    if not articles:
        logger.info("Backfill: all articles already have summaries!")
        return

    logger.info("Backfill: processing %d unsummarized articles", len(articles))

    try:
        _configure_gemini()
    except Exception:
        pass  # Already configured from Step 3

    success = 0
    for idx, article in enumerate(articles):
        logger.info("Backfill [%d/%d]: %s", idx + 1, len(articles), article["title"][:60])

        result = summarize_article(article["title"], article["url"])
        if result:
            patch_url = f"{base_url}/rest/v1/articles?id=eq.{article['id']}"
            body = {"ai_summary": result["ai_summary"], "tags": result["tags"]}
            try:
                pr = requests.patch(patch_url, json=body, headers=headers, timeout=10)
                if pr.status_code < 400:
                    success += 1
                    logger.info("  -> PATCHED (tags: %s)", result["tags"])
                else:
                    logger.error("  -> PATCH failed: %s", pr.text)
            except Exception as exc:
                logger.error("  -> PATCH error: %s", exc)
        else:
            logger.warning("  -> summarization failed")

        if idx < len(articles) - 1:
            time.sleep(API_CALL_INTERVAL)

    logger.info("Backfill complete: %d/%d articles updated", success, len(articles))


if __name__ == "__main__":
    main()
