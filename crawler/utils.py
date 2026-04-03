"""URL normalization utility for deduplication."""

from urllib.parse import urlparse, urlunparse, parse_qs, urlencode

# Query parameters that identify specific articles — keep these, strip everything else
KEEP_PARAMS = {'aid', 'article_id', 'id', 'oid', 'no', 'sid', 'idxno', 'idx', 'seq', 'articleid', 'sn'}


def normalize_url(url: str) -> str:
    """Strip tracking query params (utm_source, fbclid, etc.) keeping only article-identifying params."""
    parsed = urlparse(url)
    params = parse_qs(parsed.query)
    filtered = {k: v[0] for k, v in params.items() if k in KEEP_PARAMS}
    clean_query = urlencode(filtered) if filtered else ''
    return urlunparse((parsed.scheme, parsed.netloc, parsed.path, '', clean_query, ''))
