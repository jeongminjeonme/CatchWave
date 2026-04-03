"""Naver News Search API crawler for smart factory / AX/DX keywords."""

import os
import re
import logging
from datetime import datetime
from html import unescape

import requests

logger = logging.getLogger(__name__)

NAVER_API_URL = "https://openapi.naver.com/v1/search/news.json"

SEARCH_QUERIES = [
    "스마트팩토리",
    "산업자동화",
    "제조AI",
    "디지털트윈",
    "예지보전",
]

# Regex to strip residual HTML tags that Naver sometimes returns in titles
HTML_TAG_RE = re.compile(r"<[^>]+>")


def _clean_title(raw: str) -> str:
    """Unescape HTML entities and strip residual HTML tags."""
    text = unescape(raw)
    text = HTML_TAG_RE.sub("", text)
    return text.strip()


def _parse_naver_date(date_str: str) -> str:
    """Convert Naver's RFC-2822-like date to ISO-8601 string.

    Example input: 'Thu, 03 Apr 2026 09:00:00 +0900'
    """
    try:
        dt = datetime.strptime(date_str, "%a, %d %b %Y %H:%M:%S %z")
        return dt.isoformat()
    except (ValueError, TypeError):
        return datetime.utcnow().isoformat()


def fetch_naver_news() -> list[dict]:
    """Return a list of article dicts from Naver News Search API."""
    client_id = os.environ.get("NAVER_CLIENT_ID", "")
    client_secret = os.environ.get("NAVER_CLIENT_SECRET", "")

    if not client_id or not client_secret:
        logger.warning("NAVER_CLIENT_ID / NAVER_CLIENT_SECRET not set — skipping Naver source")
        return []

    headers = {
        "X-Naver-Client-Id": client_id,
        "X-Naver-Client-Secret": client_secret,
    }

    articles: list[dict] = []

    for query in SEARCH_QUERIES:
        try:
            params = {
                "query": query,
                "display": 20,
                "start": 1,
                "sort": "date",
            }
            resp = requests.get(NAVER_API_URL, headers=headers, params=params, timeout=15)
            resp.raise_for_status()
            data = resp.json()

            for item in data.get("items", []):
                articles.append({
                    "title": _clean_title(item.get("title", "")),
                    "url": item.get("originallink") or item.get("link", ""),
                    "source": "naver",
                    "published_at": _parse_naver_date(item.get("pubDate", "")),
                })

            logger.info("Naver '%s': fetched %d articles", query, len(data.get("items", [])))

        except requests.RequestException as exc:
            logger.error("Naver search failed for query '%s': %s", query, exc)
        except (KeyError, ValueError) as exc:
            logger.error("Naver parse error for query '%s': %s", query, exc)

    return articles
