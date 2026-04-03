-- 1. likes 테이블
CREATE TABLE likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (article_id, user_id)
);
CREATE INDEX idx_likes_article ON likes (article_id);
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "누구나 좋아요 조회" ON likes FOR SELECT USING (true);
CREATE POLICY "인증유저 좋아요" ON likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "본인만 좋아요 취소" ON likes FOR DELETE USING (auth.uid() = user_id);

-- 2. shares 로그 테이블
CREATE TABLE shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  share_type TEXT NOT NULL CHECK (share_type IN ('kakao','facebook','twitter','url_copy')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE shares ENABLE ROW LEVEL SECURITY;
CREATE POLICY "누구나 공유 로그 조회" ON shares FOR SELECT USING (true);
CREATE POLICY "누구나 공유 로그 작성" ON shares FOR INSERT WITH CHECK (true);

-- 3. profiles에 Pro tier 추가
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS subscription_tier TEXT DEFAULT 'free'
  CHECK (subscription_tier IN ('free', 'pro'));

-- 4. trending_articles 뷰 업데이트 (like_count, share_count + source/url/thumbnail 추가)
DROP VIEW IF EXISTS trending_articles;
CREATE VIEW trending_articles AS
SELECT
  a.id, a.title, a.ai_summary, a.tags, a.thumbnail_url, a.published_at, a.source, a.url,
  COUNT(DISTINCT CASE WHEN al.action_type = 'view' THEN al.id END) AS view_count,
  COUNT(DISTINCT CASE WHEN al.action_type = 'comment' THEN al.id END) AS comment_count,
  COUNT(DISTINCT CASE WHEN al.action_type = 'scrap' THEN al.id END) AS scrap_count,
  (SELECT COUNT(*) FROM likes l WHERE l.article_id = a.id) AS like_count,
  (SELECT COUNT(*) FROM shares s WHERE s.article_id = a.id) AS share_count,
  (COUNT(DISTINCT CASE WHEN al.action_type = 'view' THEN al.id END)
   + COUNT(DISTINCT CASE WHEN al.action_type = 'comment' THEN al.id END) * 3
   + COUNT(DISTINCT CASE WHEN al.action_type = 'scrap' THEN al.id END) * 5
   + (SELECT COUNT(*) FROM likes l WHERE l.article_id = a.id) * 2
  ) AS score
FROM articles a
LEFT JOIN activity_logs al ON a.id = al.article_id
WHERE a.published_at > NOW() - INTERVAL '7 days'
GROUP BY a.id
ORDER BY score DESC
LIMIT 20;
