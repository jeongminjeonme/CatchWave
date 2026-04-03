"""Gemini Flash AI summarizer and tag extractor."""

import json
import os
import time
import logging

import google.generativeai as genai

logger = logging.getLogger(__name__)

# Predefined tag pool — the model must pick from these only
PREDEFINED_TAGS = [
    "스마트팩토리", "비전AI", "예지보전", "로보틱스", "디지털트윈",
    "MES", "ERP", "SCM", "PLM", "IoT/IIoT",
    "엣지컴퓨팅", "AMR/AGV", "자동화설비", "에너지관리", "품질관리",
    "생성형AI", "정부지원사업", "규제/인증",
]

PROMPT_TEMPLATE = """당신은 스마트팩토리·제조AX/DX 전문 뉴스 큐레이터입니다.

아래 뉴스 기사의 제목과 URL을 보고 다음을 수행하세요:

1. **ai_summary**: 해당 기사의 핵심 내용을 한국어 3줄로 요약하세요.
   - 첫 줄: 기사의 핵심 사실 (무엇이 일어났는가)
   - 둘째 줄: 산업적 의미 또는 배경
   - 셋째 줄: 향후 전망 또는 시사점

2. **tags**: 아래 태그 목록에서 기사와 관련된 태그를 1~4개 선택하세요.
   허용 태그: {tags}

---
기사 제목: {title}
기사 URL: {url}
---

반드시 아래 JSON 형식으로만 응답하세요 (추가 텍스트 없이):
{{
  "ai_summary": "첫째 줄\\n둘째 줄\\n셋째 줄",
  "tags": ["태그1", "태그2"]
}}"""

# Gemini 2.5 Flash free tier: 20 RPD → sleep 5s between calls for RPM safety
API_CALL_INTERVAL = 5


def _configure_gemini():
    """Configure the Gemini API client."""
    api_key = os.environ.get("GEMINI_API_KEY", "")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY environment variable is not set")
    genai.configure(api_key=api_key)


def _parse_response(text: str) -> dict:
    """Parse the model response, handling markdown code fences if present."""
    cleaned = text.strip()

    # Strip markdown code fences (```json ... ```)
    if cleaned.startswith("```"):
        lines = cleaned.split("\n")
        # Remove first line (```json) and last line (```)
        lines = [l for l in lines if not l.strip().startswith("```")]
        cleaned = "\n".join(lines).strip()

    return json.loads(cleaned)


def summarize_article(title: str, url: str) -> dict | None:
    """Generate an AI summary and tags for a single article.

    Returns:
        dict with 'ai_summary' (str) and 'tags' (list[str]), or None on failure.
    """
    prompt = PROMPT_TEMPLATE.format(
        tags=", ".join(PREDEFINED_TAGS),
        title=title,
        url=url,
    )

    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        response = model.generate_content(prompt)

        if not response.text:
            logger.warning("Empty Gemini response for: %s", title)
            return None

        result = _parse_response(response.text)

        # Validate tags — keep only those in the predefined list
        valid_tags = [t for t in result.get("tags", []) if t in PREDEFINED_TAGS]

        return {
            "ai_summary": result.get("ai_summary", ""),
            "tags": valid_tags,
        }

    except json.JSONDecodeError as exc:
        logger.error("Failed to parse Gemini JSON for '%s': %s", title, exc)
        return None
    except Exception as exc:
        logger.error("Gemini API error for '%s': %s", title, exc)
        return None


def summarize_articles(articles: list[dict]) -> list[dict]:
    """Summarize a batch of articles, respecting the 15 RPM rate limit.

    Mutates each article dict in-place by adding 'ai_summary' and 'tags' fields.
    Returns the list of successfully summarized articles.
    """
    _configure_gemini()

    summarized = []
    total = len(articles)

    for idx, article in enumerate(articles):
        logger.info("[%d/%d] Summarizing: %s", idx + 1, total, article["title"][:60])

        result = summarize_article(article["title"], article["url"])

        if result:
            article["ai_summary"] = result["ai_summary"]
            article["tags"] = result["tags"]
            summarized.append(article)
            logger.info("  -> tags: %s", result["tags"])
        else:
            # Still include the article but without summary/tags
            article["ai_summary"] = None
            article["tags"] = []
            summarized.append(article)
            logger.warning("  -> summarization failed, article kept without summary")

        # Rate limit: sleep 5s between calls (15 RPM = 1 call per 4s, 5s for safety)
        if idx < total - 1:
            time.sleep(API_CALL_INTERVAL)

    return summarized
