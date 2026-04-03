"""RSS feed crawler for smart factory / AX/DX news sources."""

import logging
import re
from datetime import datetime
from time import mktime

import feedparser

logger = logging.getLogger(__name__)

# Korean AX/DX-focused RSS feeds
# "filter": False means accept ALL articles from domain-specific feeds
RSS_FEEDS = [
    {"url": "https://www.hellot.net/rss/allArticle.xml", "name": "헬로티", "filter": False},
    {"url": "http://www.fajournal.com/rss/allArticle.xml", "name": "FA저널", "filter": False},
    {"url": "https://www.irobotnews.com/rss/allArticle.xml", "name": "로봇신문", "filter": False},
    {"url": "https://www.aitimes.com/rss/allArticle.xml", "name": "AI타임스", "filter": False},
    {"url": "https://zdnet.co.kr/rss/newsall.xml", "name": "ZDNet", "filter": True},
]

# Keywords used to filter relevant articles from general feeds
FILTER_KEYWORDS = [
    "스마트팩토리", "스마트 팩토리", "smart factory",
    "산업자동화", "산업 자동화", "공장자동화", "공장 자동화",
    "제조AI", "제조 AI", "제조업", "manufacturing",
    "디지털트윈", "디지털 트윈", "digital twin",
    "예지보전", "예지 보전", "predictive maintenance",
    "MES", "ERP", "SCM", "PLM",
    "IoT", "IIoT", "엣지컴퓨팅", "edge computing",
    "AMR", "AGV", "로봇", "robot",
    "비전AI", "비전 AI", "머신비전", "machine vision",
    "자동화설비", "자동화 설비",
    "생성형AI", "생성형 AI", "generative AI",
    "AX", "DX", "디지털전환", "디지털 전환",
]


def _matches_filter(title: str) -> bool:
    """Check if the article title contains any AX/DX-related keyword."""
    title_lower = title.lower()
    return any(kw.lower() in title_lower for kw in FILTER_KEYWORDS)


def _parse_published(entry) -> str:
    """Extract ISO-8601 published date from a feedparser entry."""
    try:
        if hasattr(entry, "published_parsed") and entry.published_parsed:
            dt = datetime.fromtimestamp(mktime(entry.published_parsed))
            return dt.isoformat()
        if hasattr(entry, "updated_parsed") and entry.updated_parsed:
            dt = datetime.fromtimestamp(mktime(entry.updated_parsed))
            return dt.isoformat()
    except (TypeError, ValueError, OverflowError):
        pass
    return datetime.utcnow().isoformat()


def _extract_thumbnail(entry) -> str | None:
    """Extract thumbnail URL from RSS entry (media:content, enclosure, or img tag)."""
    # 1. media:content
    media = entry.get("media_content", [])
    if media and media[0].get("url"):
        return media[0]["url"]
    # 2. enclosure
    enclosures = entry.get("enclosures", [])
    if enclosures and enclosures[0].get("href"):
        return enclosures[0]["href"]
    # 3. First <img> in summary/content
    content = entry.get("summary", "") or ""
    if not content:
        content_list = entry.get("content", [])
        if content_list:
            content = content_list[0].get("value", "")
    match = re.search(r'<img[^>]+src="([^"]+)"', content)
    if match:
        return match.group(1)
    return None


def fetch_rss_feeds() -> list[dict]:
    """Return a list of filtered article dicts from all configured RSS feeds."""
    articles: list[dict] = []

    for feed_info in RSS_FEEDS:
        feed_url = feed_info["url"]
        feed_name = feed_info["name"]

        try:
            feed = feedparser.parse(feed_url)

            if feed.bozo and not feed.entries:
                logger.warning("RSS feed '%s' (%s) returned a bozo error: %s",
                               feed_name, feed_url, feed.bozo_exception)
                continue

            count = 0
            for entry in feed.entries:
                title = entry.get("title", "").strip()
                link = entry.get("link", "").strip()

                if not title or not link:
                    continue

                if feed_info.get("filter", True) and not _matches_filter(title):
                    continue

                articles.append({
                    "title": title,
                    "url": link,
                    "source": feed_name,
                    "published_at": _parse_published(entry),
                    "thumbnail_url": _extract_thumbnail(entry),
                })
                count += 1

            logger.info("RSS '%s': %d relevant articles from %d total entries",
                        feed_name, count, len(feed.entries))

        except Exception as exc:
            logger.error("RSS feed '%s' (%s) failed: %s", feed_name, feed_url, exc)

    return articles
