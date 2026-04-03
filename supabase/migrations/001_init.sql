-- ============================================================
-- CatchWave MVP 초기 스키마
-- Supabase Dashboard → SQL Editor에서 실행
-- ============================================================

-- 1. profiles (auth.users 확장)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT,
  avatar_url TEXT,
  focus_keywords TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- OAuth 가입 시 자동 생성 트리거
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "누구나 프로필 조회" ON profiles FOR SELECT USING (true);
CREATE POLICY "본인만 프로필 수정" ON profiles FOR UPDATE USING (auth.uid() = id);

-- 2. articles
CREATE TABLE articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  url TEXT NOT NULL UNIQUE,
  source TEXT NOT NULL,
  ai_summary TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  thumbnail_url TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_articles_published_at ON articles (published_at DESC);
CREATE INDEX idx_articles_tags ON articles USING GIN (tags);
CREATE INDEX idx_articles_source ON articles (source);

ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "누구나 기사 조회" ON articles FOR SELECT USING (true);

-- 3. comments
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (char_length(content) BETWEEN 1 AND 2000),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_comments_article_id ON comments (article_id, created_at);

ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "누구나 댓글 조회" ON comments FOR SELECT USING (true);
CREATE POLICY "인증 유저 댓글 작성" ON comments FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "본인만 댓글 수정" ON comments FOR UPDATE
  USING (auth.uid() = user_id);
CREATE POLICY "본인만 댓글 삭제" ON comments FOR DELETE
  USING (auth.uid() = user_id);

-- 4. scraps
CREATE TABLE scraps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  memo TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (article_id, user_id)
);

CREATE INDEX idx_scraps_user_id ON scraps (user_id, created_at DESC);

ALTER TABLE scraps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "본인 스크랩만 조회" ON scraps FOR SELECT
  USING (auth.uid() = user_id);
CREATE POLICY "인증 유저 스크랩 생성" ON scraps FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "본인만 스크랩 삭제" ON scraps FOR DELETE
  USING (auth.uid() = user_id);

-- 5. activity_logs
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  action_type TEXT NOT NULL CHECK (action_type IN ('view', 'comment', 'scrap')),
  article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  keyword TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_activity_logs_created_at ON activity_logs (created_at DESC);
CREATE INDEX idx_activity_logs_keyword ON activity_logs (keyword, created_at DESC);
CREATE INDEX idx_activity_logs_action ON activity_logs (action_type, created_at DESC);

ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "누구나 로그 조회" ON activity_logs FOR SELECT USING (true);
CREATE POLICY "누구나 로그 작성" ON activity_logs FOR INSERT WITH CHECK (true);

-- 6. email_leads
CREATE TABLE email_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  source_button TEXT NOT NULL DEFAULT 'pro_unlock',
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE email_leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "누구나 리드 생성" ON email_leads FOR INSERT WITH CHECK (true);

-- 7. 대시보드 집계 뷰
CREATE OR REPLACE VIEW hot_keywords AS
SELECT
  keyword,
  COUNT(*) AS count,
  COUNT(DISTINCT user_id) AS unique_users
FROM activity_logs
WHERE keyword IS NOT NULL
  AND created_at > NOW() - INTERVAL '7 days'
GROUP BY keyword
ORDER BY count DESC
LIMIT 30;

CREATE OR REPLACE VIEW trending_articles AS
SELECT
  a.id,
  a.title,
  a.ai_summary,
  a.tags,
  a.published_at,
  COUNT(DISTINCT CASE WHEN al.action_type = 'view' THEN al.id END) AS view_count,
  COUNT(DISTINCT CASE WHEN al.action_type = 'comment' THEN al.id END) AS comment_count,
  COUNT(DISTINCT CASE WHEN al.action_type = 'scrap' THEN al.id END) AS scrap_count,
  (COUNT(DISTINCT CASE WHEN al.action_type = 'view' THEN al.id END)
   + COUNT(DISTINCT CASE WHEN al.action_type = 'comment' THEN al.id END) * 3
   + COUNT(DISTINCT CASE WHEN al.action_type = 'scrap' THEN al.id END) * 5
  ) AS score
FROM articles a
LEFT JOIN activity_logs al ON a.id = al.article_id
WHERE a.published_at > NOW() - INTERVAL '7 days'
GROUP BY a.id
ORDER BY score DESC
LIMIT 10;
