# CatchWave — Technical Requirements Document (TRD)

> PRD의 "무엇을 만들 것인가"를 **"어떻게 구현할 것인가"**로 변환하는 기술 설계서.

| 항목 | 내용 |
|------|------|
| 프로젝트명 | CatchWave |
| 버전 | v1.0 (MVP) |
| 작성일 | 2026-04-03 |
| 기반 문서 | PRD v1.0 (동일 디렉토리) |

---

## 1. 시스템 아키텍처

### 1-1. 전체 구조도

```
┌─────────────────────────────────────────────────────────────────────┐
│                        사용자 브라우저                                │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌───────┐  ┌────────┐  │
│  │ 메인(/)  │  │기사상세  │  │대시보드  │  │마이    │  │로그인  │  │
│  │          │  │(/article)│  │(/dash)   │  │페이지  │  │        │  │
│  └──────────┘  └──────────┘  └──────────┘  └───────┘  └────────┘  │
└───────────────────────────┬─────────────────────────────────────────┘
                            │ HTTPS
┌───────────────────────────▼─────────────────────────────────────────┐
│                     Vercel (Next.js App Router)                      │
│                                                                      │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────────┐                │
│  │ ISR 캐싱    │  │ Server      │  │ Route        │                │
│  │ (기사 목록) │  │ Components  │  │ Handlers     │                │
│  │ revalidate  │  │ (SSR)       │  │ (API Routes) │                │
│  │ = 300s      │  │             │  │              │                │
│  └──────┬──────┘  └──────┬──────┘  └──────┬───────┘                │
│         │                │                │                          │
│         └────────────────┼────────────────┘                          │
│                          │ supabase-js (anon key)                    │
└──────────────────────────┼───────────────────────────────────────────┘
                           │
┌──────────────────────────▼───────────────────────────────────────────┐
│                     Supabase (Free Tier)                              │
│                                                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐    │
│  │ Auth     │  │ Database │  │ Storage  │  │ RLS Policies     │    │
│  │ (OAuth)  │  │ (Pg)     │  │ (미사용) │  │ (테이블별 적용)  │    │
│  └──────────┘  └──────────┘  └──────────┘  └──────────────────┘    │
└──────────────────────────▲───────────────────────────────────────────┘
                           │ service_role key
┌──────────────────────────┼───────────────────────────────────────────┐
│                GitHub Actions (Cron Worker)                           │
│                                                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐            │
│  │ 크롤러   │  │ Gemini   │  │ DB 적재  │  │ 스케줄   │            │
│  │ (Python) │→ │ 요약기   │→ │ (upsert) │  │ (Cron)   │            │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘            │
└──────────────────────────────────────────────────────────────────────┘
```

### 1-2. 통신 흐름 요약

| 경로 | 프로토콜 | 인증 | 용도 |
|------|---------|------|------|
| 브라우저 → Vercel | HTTPS | 없음 / OAuth 세션 | 페이지 렌더링, API 호출 |
| Vercel → Supabase | HTTPS | `anon` key + RLS | DB CRUD (클라이언트 권한) |
| GitHub Actions → Supabase | HTTPS | `service_role` key | 기사 INSERT (RLS 우회) |
| GitHub Actions → Gemini API | HTTPS | API Key | 기사 요약 생성 |
| GitHub Actions → 외부 소스 | HTTPS | API Key / 없음 | 뉴스 크롤링 |

---

## 2. 디렉토리 구조

```
CatchWave/
├── .github/
│   └── workflows/
│       └── crawl.yml                 # GitHub Actions 크롤링 워크플로우
│
├── crawler/                          # Python 크롤링 파이프라인
│   ├── requirements.txt              # feedparser, google-generativeai, supabase-py, requests, beautifulsoup4
│   ├── main.py                       # 엔트리포인트 (소스별 크롤러 실행 → URL 정규화 → 요약 → DB 적재)
│   ├── utils.py                      # URL 정규화(normalize_url), 공통 유틸리티
│   ├── sources/
│   │   ├── naver_news.py             # 네이버 뉴스 API 크롤러
│   │   ├── bizinfo.py                # 기업마당 Open API 크롤러
│   │   ├── rss_feeds.py              # RSS 피드 통합 크롤러 (헬로티, FA저널, 로봇신문, AI타임스, ZDNet)
│   │   └── html_scrapers.py          # HTML 스크래핑 (스마트제조혁신추진단, K-Startup)
│   ├── summarizer.py                 # Gemini Flash 요약 + 태그 추출 모듈
│   └── db.py                         # Supabase 적재 모듈 (ON CONFLICT 처리)
│
├── src/                              # Next.js App Router
│   ├── app/
│   │   ├── layout.tsx                # 루트 레이아웃 (Navbar, Footer, Providers)
│   │   ├── page.tsx                  # 메인 페이지 (브리핑 리스트) — ISR
│   │   ├── article/
│   │   │   └── [id]/
│   │   │       └── page.tsx          # 기사 상세 (3줄 요약, 댓글, Fake Door)
│   │   ├── dashboard/
│   │   │   └── page.tsx              # 대시보드 (키워드 클라우드, 랭킹) — ISR
│   │   ├── mypage/
│   │   │   └── page.tsx              # 마이페이지 (키워드 설정, 스크랩) — 인증 필요
│   │   ├── auth/
│   │   │   ├── login/
│   │   │   │   └── page.tsx          # 로그인 페이지
│   │   │   └── callback/
│   │   │       └── route.ts          # OAuth 콜백 처리
│   │   └── api/
│   │       └── lead/
│   │           └── route.ts          # Fake Door 이메일 리드 수집 API
│   │
│   ├── components/
│   │   ├── ui/                       # Shadcn/ui 컴포넌트
│   │   ├── ArticleCard.tsx           # 기사 카드 (메인 리스트용)
│   │   ├── ArticleDetail.tsx         # 기사 상세 뷰
│   │   ├── CommentSection.tsx        # 댓글 영역 (CRUD)
│   │   ├── CommentItem.tsx           # 개별 댓글
│   │   ├── FakeDoor.tsx              # Fake Door 블러 + Pro 버튼 + 팝업
│   │   ├── KeywordCloud.tsx          # 대시보드 키워드 클라우드
│   │   ├── TrendRanking.tsx          # 대시보드 관심도 랭킹
│   │   ├── Navbar.tsx                # 상단 네비게이션
│   │   └── Footer.tsx                # 하단 푸터
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts             # 브라우저용 Supabase 클라이언트 (anon key)
│   │   │   ├── server.ts             # 서버 컴포넌트용 Supabase 클라이언트
│   │   │   └── middleware.ts         # Auth 미들웨어 (세션 갱신)
│   │   ├── types.ts                  # TypeScript 타입 정의 (DB 스키마 기반)
│   │   └── constants.ts              # 상수 (태그 목록, 키워드 등)
│   │
│   └── hooks/
│       ├── useArticles.ts            # 기사 목록 SWR 훅
│       ├── useComments.ts            # 댓글 SWR 훅
│       └── useAuth.ts                # 인증 상태 훅
│
├── public/                           # 정적 에셋
├── DESIGN.md                         # 디자인 시스템 명세서
├── CLAUDE.md                         # 하네스 마스터 지시서
├── context/                          # 하네스 거버넌스 문서
├── .env.local.example                # 환경변수 템플릿
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## 3. 데이터베이스 스키마 (SQL)

### 3-1. profiles (User 확장)

```sql
-- Supabase auth.users를 확장하는 프로필 테이블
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

-- RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "누구나 프로필 조회" ON profiles FOR SELECT USING (true);
CREATE POLICY "본인만 프로필 수정" ON profiles FOR UPDATE USING (auth.uid() = id);
```

### 3-2. articles

```sql
CREATE TABLE articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  url TEXT NOT NULL UNIQUE,              -- 중복 크롤링 방지
  source TEXT NOT NULL,                  -- 'naver', 'bizinfo', 'hellot', 'zdnet' 등
  ai_summary TEXT NOT NULL,              -- Gemini Flash 3줄 요약
  tags TEXT[] DEFAULT '{}',              -- ['비전AI', '예지보전', '로보틱스']
  thumbnail_url TEXT,
  published_at TIMESTAMPTZ,              -- 원문 게시일
  created_at TIMESTAMPTZ DEFAULT NOW()   -- DB 적재일
);

CREATE INDEX idx_articles_published_at ON articles (published_at DESC);
CREATE INDEX idx_articles_tags ON articles USING GIN (tags);
CREATE INDEX idx_articles_source ON articles (source);

-- RLS: 누구나 읽기, 쓰기는 service_role만
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "누구나 기사 조회" ON articles FOR SELECT USING (true);
-- INSERT/UPDATE/DELETE 정책 없음 = 클라이언트 차단, service_role key만 가능
```

### 3-3. comments

```sql
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (char_length(content) BETWEEN 1 AND 2000),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_comments_article_id ON comments (article_id, created_at);

-- RLS
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "누구나 댓글 조회" ON comments FOR SELECT USING (true);
CREATE POLICY "인증 유저 댓글 작성" ON comments FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "본인만 댓글 수정" ON comments FOR UPDATE
  USING (auth.uid() = user_id);
CREATE POLICY "본인만 댓글 삭제" ON comments FOR DELETE
  USING (auth.uid() = user_id);
```

### 3-4. scraps

```sql
CREATE TABLE scraps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  memo TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (article_id, user_id)           -- 동일 기사 중복 스크랩 방지
);

CREATE INDEX idx_scraps_user_id ON scraps (user_id, created_at DESC);

-- RLS
ALTER TABLE scraps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "본인 스크랩만 조회" ON scraps FOR SELECT
  USING (auth.uid() = user_id);
CREATE POLICY "인증 유저 스크랩 생성" ON scraps FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "본인만 스크랩 삭제" ON scraps FOR DELETE
  USING (auth.uid() = user_id);
```

### 3-5. activity_logs

```sql
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,  -- nullable (비로그인 view)
  action_type TEXT NOT NULL CHECK (action_type IN ('view', 'comment', 'scrap')),
  article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  keyword TEXT,                           -- 연관 키워드 (태그 기반)
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_activity_logs_created_at ON activity_logs (created_at DESC);
CREATE INDEX idx_activity_logs_keyword ON activity_logs (keyword, created_at DESC);
CREATE INDEX idx_activity_logs_action ON activity_logs (action_type, created_at DESC);

-- RLS
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "누구나 로그 조회" ON activity_logs FOR SELECT USING (true);
CREATE POLICY "누구나 로그 작성" ON activity_logs FOR INSERT WITH CHECK (true);
```

### 3-6. email_leads

```sql
CREATE TABLE email_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,             -- 중복 수집 방지
  source_button TEXT NOT NULL DEFAULT 'pro_unlock',  -- 어떤 Fake Door에서 왔는지
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,  -- 로그인 유저 추적
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS: 쓰기만 허용, 읽기 전면 차단
ALTER TABLE email_leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "누구나 리드 생성" ON email_leads FOR INSERT WITH CHECK (true);
-- SELECT/UPDATE/DELETE 정책 없음 = 프론트엔드 전면 차단
```

### 3-7. 대시보드용 집계 뷰 (Materialized View 또는 SQL)

```sql
-- 최근 7일 핫 키워드 (키워드 클라우드용)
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

-- 최근 7일 인기 기사 (관심도 랭킹용)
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
```

**관심도 점수(Score) 산출 공식:**
- view = 1점, comment = 3점, scrap = 5점
- 단순 조회보다 댓글, 댓글보다 스크랩에 가중치를 부여하여 '진짜 관심'을 측정

---

## 4. API 명세

### 4-1. Next.js Route Handlers

| Method | Path | 인증 | 설명 |
|--------|------|------|------|
| POST | `/api/lead` | 불필요 | Fake Door 이메일 리드 수집 |

```typescript
// POST /api/lead
// Request Body:
{ email: string; source_button?: string; }

// 로그인 유저: 서버에서 세션의 email + user_id 자동 사용 (body의 email 무시)
// 비로그인 유저: body.email 사용

// Response:
{ success: boolean; message: string; }
```

### 4-2. Supabase 직접 호출 (supabase-js)

프론트엔드에서 `supabase-js`로 직접 DB를 호출한다. REST API를 별도 구축하지 않는다.

| 작업 | 호출 방식 | 비고 |
|------|----------|------|
| 기사 목록 조회 | `supabase.from('articles').select().order('published_at', { ascending: false })` | ISR 서버 컴포넌트에서 호출 |
| 기사 상세 조회 | `supabase.from('articles').select().eq('id', id).single()` | 서버 컴포넌트 |
| 댓글 목록 조회 | `supabase.from('comments').select('*, profiles(name, avatar_url)').eq('article_id', id)` | SWR 클라이언트 |
| 댓글 작성 | `supabase.from('comments').insert({ article_id, user_id, content })` | 인증 필요 |
| 댓글 수정 | `supabase.from('comments').update({ content, updated_at }).eq('id', commentId)` | 본인만 |
| 댓글 삭제 | `supabase.from('comments').delete().eq('id', commentId)` | 본인만 |
| 스크랩 토글 | `supabase.from('scraps').upsert({ article_id, user_id })` / `.delete()` | 인증 필요 |
| 활동 로그 기록 | `supabase.from('activity_logs').insert({ user_id, action_type, article_id, keyword })` | 비로그인도 가능 |
| 핫 키워드 조회 | `supabase.from('hot_keywords').select()` | ISR 서버 컴포넌트 |
| 트렌딩 기사 조회 | `supabase.from('trending_articles').select()` | ISR 서버 컴포넌트 |
| 내 스크랩 조회 | `supabase.from('scraps').select('*, articles(*)').eq('user_id', uid)` | 인증 필요 |
| 키워드 설정 저장 | `supabase.from('profiles').update({ focus_keywords }).eq('id', uid)` | 본인만 |

---

## 5. 페이지별 기술 명세

### 5-1. 메인 페이지 (`/`)

| 항목 | 명세 |
|------|------|
| 렌더링 | **ISR** (revalidate: 300초) |
| 데이터 | `articles` 테이블에서 최신순 20건 조회 (페이지네이션: 커서 기반) |
| 주요 컴포넌트 | `ArticleCard` 리스트, 태그 필터 칩, 검색 바 |
| 인증 | 불필요 (비로그인 접근 가능) |
| 캐싱 전략 | ISR로 5분마다 정적 페이지 재생성. 새벽 크롤링 후 첫 요청 시 자동 갱신 |

```typescript
// src/app/page.tsx (Server Component)
export const revalidate = 300; // 5분 ISR

export default async function HomePage() {
  const supabase = createServerClient();
  const { data: articles } = await supabase
    .from('articles')
    .select('id, title, ai_summary, tags, source, published_at, thumbnail_url')
    .order('published_at', { ascending: false })
    .limit(20);
  // ...render ArticleCard list
}
```

### 5-2. 기사 상세 페이지 (`/article/[id]`)

| 항목 | 명세 |
|------|------|
| 렌더링 | **SSR** (동적 — 댓글 실시간성 필요) |
| 데이터 | 기사 1건 + 댓글 목록 + 댓글 수 |
| 주요 컴포넌트 | `ArticleDetail`, `CommentSection`, `FakeDoor` |
| 인증 | 기사 열람은 불필요. 댓글 작성은 로그인 필요 |
| Activity Log | 페이지 진입 시 `view` 로그 자동 기록 |

```typescript
// src/app/article/[id]/page.tsx
export default async function ArticlePage({ params }: { params: { id: string } }) {
  const supabase = createServerClient();
  const { data: article } = await supabase
    .from('articles')
    .select()
    .eq('id', params.id)
    .single();
  // SSR로 기사 렌더링, 댓글은 클라이언트 SWR로 fetch
}
```

### 5-3. 대시보드 (`/dashboard`)

| 항목 | 명세 |
|------|------|
| 렌더링 | **ISR** (revalidate: 600초 = 10분) |
| 데이터 | `hot_keywords` 뷰 + `trending_articles` 뷰 |
| 주요 컴포넌트 | `KeywordCloud`, `TrendRanking` |
| 인증 | 불필요 |
| 시각화 | 키워드 클라우드: CSS 기반 (font-size 가변). 랭킹: 순위 리스트 |

### 5-4. 마이페이지 (`/mypage`)

| 항목 | 명세 |
|------|------|
| 렌더링 | **SSR** (인증 필수, 리다이렉트) |
| 데이터 | `profiles` (focus_keywords) + `scraps` JOIN `articles` |
| 주요 컴포넌트 | 키워드 태그 편집기, 스크랩 리스트 |
| 인증 | 필수. 미로그인 시 `/auth/login`으로 리다이렉트 |

### 5-5. 로그인 (`/auth/login`)

| 항목 | 명세 |
|------|------|
| 렌더링 | 클라이언트 컴포넌트 |
| 인증 흐름 | Supabase `signInWithOAuth({ provider: 'google' })` |
| 콜백 | `/auth/callback/route.ts`에서 code → session 교환 |
| 리다이렉트 | 로그인 전 페이지로 복귀 (`redirectTo` 파라미터) |

---

## 6. GitHub Actions 크롤링 파이프라인

### 6-1. 워크플로우 설정

```yaml
# .github/workflows/crawl.yml
name: Daily AX/DX News Crawl

on:
  schedule:
    - cron: '0 18 * * *'    # UTC 18:00 = KST 03:00 (매일 새벽 3시)
  workflow_dispatch:          # 수동 실행 지원

jobs:
  crawl:
    runs-on: ubuntu-latest
    timeout-minutes: 45       # 300건 × 5초 sleep = 25분 + 크롤링 시간 버퍼

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'

      - name: Install dependencies
        run: pip install -r crawler/requirements.txt

      - name: Run crawler
        env:
          SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
          SUPABASE_SERVICE_ROLE_KEY: ${{ secrets.SUPABASE_SERVICE_ROLE_KEY }}
          GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}
          NAVER_CLIENT_ID: ${{ secrets.NAVER_CLIENT_ID }}
          NAVER_CLIENT_SECRET: ${{ secrets.NAVER_CLIENT_SECRET }}
        run: python crawler/main.py
```

### 6-2. 크롤링 파이프라인 로직

```
main.py 실행 흐름:

1. [수집] 각 소스별 크롤러 실행 → 원시 기사 리스트 수집
   ├── naver_news.py:   네이버 뉴스 API (키워드 5개 × 각 20건 = 최대 100건)
   ├── bizinfo.py:      기업마당 Open API (최대 50건)
   ├── rss_feeds.py:    RSS 5개 매체 (각 최대 30건 = 150건)
   └── html_scrapers.py: HTML 2개 사이트 (각 최대 20건 = 40건)
   
2. [URL 정규화] 각 URL에서 추적용 쿼리 파라미터 제거 (normalize_url)
   ├── ?sid=, &utm_source=, &utm_medium=, &fbclid= 등 제거
   ├── urllib.parse로 scheme+netloc+path만 추출
   └── 정규화된 URL 기준으로 수집 리스트 내 중복 제거

3. [요약] summarizer.py → Gemini Flash 호출
   ├── 기사별 프롬프트: "다음 기사를 스마트팩토리/AX/DX 관점에서 3줄로 요약하고,
   │                     핵심 기술 태그를 3개 이내로 추출하시오."
   ├── time.sleep(5) 삽입 (15 RPM 제한 대응)
   ├── 노이즈 필터링: Gemini 응답에 "관련 없음" 판정 시 스킵
   └── 일일 최대 300건 하드 리밋

4. [적재] db.py → Supabase INSERT
   └── ON CONFLICT (url) DO NOTHING (중복 적재 방지)
```

### 6-3. Gemini 프롬프트 템플릿

```python
SYSTEM_PROMPT = """당신은 스마트팩토리, 공장자동화(FA), AX/DX(인공지능/디지털전환) 분야의 
산업 분석가입니다. 아래 기사를 읽고 두 가지를 수행하세요:

1. **관련성 판별**: 이 기사가 스마트팩토리, 제조 자동화, 산업 AI, 디지털 트윈, 
   예지보전, 로보틱스, 정부 제조업 지원사업 중 하나 이상과 직접 관련이 있습니까?
   - 관련 없으면 "SKIP"만 반환
   - 관련 있으면 아래 2번 수행

2. **요약 및 태그 추출**: 
   - summary: 현장 DX 기획자가 3분 안에 파악할 수 있도록 핵심 내용을 3줄로 요약
   - tags: 핵심 기술 키워드 1~3개 (예: 비전AI, 예지보전, AMR, 디지털트윈)

JSON 형식으로 응답:
{"relevant": true, "summary": "...", "tags": ["...", "..."]}
또는
{"relevant": false}
"""
```

### 6-4. URL 정규화 로직 (`crawler/utils.py`)

```python
from urllib.parse import urlparse, urlunparse, parse_qs, urlencode

# 보존할 쿼리 파라미터 화이트리스트 (기사 식별에 필수인 것만)
KEEP_PARAMS = {'aid', 'article_id', 'id', 'oid', 'no'}

def normalize_url(url: str) -> str:
    """추적용 쿼리 파라미터를 제거하여 기사 고유 URL만 추출.
    
    예시:
    - https://n.news.naver.com/article/001/123?sid=105&utm_source=google
      → https://n.news.naver.com/article/001/123?sid=105
    - https://hellot.net/news/1234?fbclid=abc&ref=twitter
      → https://hellot.net/news/1234
    """
    parsed = urlparse(url)
    # 기사 식별용 파라미터만 보존, 나머지(utm, fbclid 등) 제거
    params = parse_qs(parsed.query)
    filtered = {k: v[0] for k, v in params.items() if k in KEEP_PARAMS}
    clean_query = urlencode(filtered) if filtered else ''
    return urlunparse((parsed.scheme, parsed.netloc, parsed.path, '', clean_query, ''))
```

### 6-5. 월간 리소스 소비 예상

| 리소스 | 일일 사용량 | 월간 사용량 | 무료 한도 | 여유분 |
|--------|-----------|-----------|----------|--------|
| GitHub Actions | ~30분 | ~900분 | 2,000분 | 55% 여유 |
| Gemini API | ~300회 | ~9,000회 | 45,000회 | 80% 여유 |
| Supabase DB | ~300 INSERT | ~9,000행 | 500MB | 충분 (1행 ≈ 1KB → 9MB/월) |

---

## 7. 인증 흐름 상세

### 7-1. Google OAuth + Supabase Auth

```
[사용자] → "Google로 로그인" 클릭
    │
    ▼
[Supabase Auth] → Google OAuth 동의 화면 리다이렉트
    │
    ▼
[Google] → 사용자 인증 → authorization code 발급
    │
    ▼
[/auth/callback/route.ts] → code를 Supabase에 전달 → session 생성
    │
    ▼
[Supabase] → auth.users에 유저 생성 → on_auth_user_created 트리거
    │                                      → profiles 테이블에 자동 INSERT
    ▼
[사용자] → 원래 페이지로 리다이렉트 (세션 쿠키 설정됨)
```

### 7-2. 미들웨어 (세션 갱신)

```typescript
// src/middleware.ts
// 모든 요청에서 Supabase 세션 갱신 (토큰 만료 방지)
// /auth/callback, /_next/static 등은 제외
```

### 7-3. 인증 가드

| 페이지 | 가드 동작 |
|--------|----------|
| `/mypage` | 미로그인 → `/auth/login?redirectTo=/mypage` |
| `/article/[id]` 댓글 영역 | 미로그인 → "로그인 후 댓글을 작성할 수 있습니다" 안내 + 로그인 버튼 |
| 그 외 | 가드 없음 |

---

## 8. 환경 변수

### 8-1. 프론트엔드 (`.env.local`)

```bash
# 브라우저에 노출되는 공개 키 (NEXT_PUBLIC_ 접두사)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...

# 서버 전용 (Route Handler에서만 사용)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIs...  # Fake Door API에서 lead INSERT용
```

### 8-2. GitHub Actions (Secrets)

```bash
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIs...
GEMINI_API_KEY=AIza...
NAVER_CLIENT_ID=xxxxxxxxxx
NAVER_CLIENT_SECRET=xxxxxxxxxx
```

### 8-3. `.env.local.example` (커밋 대상)

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# 아래는 GitHub Actions Secrets에만 설정 (로컬 개발 시 불필요)
# GEMINI_API_KEY=
# NAVER_CLIENT_ID=
# NAVER_CLIENT_SECRET=
```

---

## 9. 성능 요구사항

| 지표 | 목표치 | 달성 방법 |
|------|--------|----------|
| 메인 페이지 LCP | < 2.5초 | ISR 정적 캐싱 + 이미지 lazy load |
| 기사 상세 TTFB | < 1.0초 | SSR + Supabase Edge Functions (가까운 리전) |
| 대시보드 로드 | < 3.0초 | ISR 10분 캐싱 + DB View 사전 집계 |
| Supabase DB 쿼리 | < 200ms | 적절한 인덱스 (3-1~3-6에 정의) |
| 일일 DB Read | < 50,000회 | ISR 캐싱으로 Direct Hit 최소화 |

---

## 10. 에러 처리 전략

| 계층 | 에러 유형 | 처리 방식 |
|------|----------|----------|
| **크롤러** | 외부 소스 응답 실패 (timeout, 403) | 해당 소스 스킵, 다음 소스 계속 진행. 전체 실패 시 GitHub Actions에서 경고 알림 |
| **크롤러** | Gemini 429 (RPM 초과) | 지수 백오프 (5초 → 10초 → 20초) 후 재시도, 3회 실패 시 해당 기사 스킵 |
| **크롤러** | Supabase INSERT 실패 | `ON CONFLICT DO NOTHING`으로 중복 무시. 네트워크 에러 시 3회 재시도 |
| **프론트엔드** | Supabase 쿼리 실패 | SWR `errorRetryCount: 3`. 실패 시 "데이터를 불러오는 중 문제가 발생했습니다" 표시 |
| **프론트엔드** | 인증 세션 만료 | 미들웨어에서 자동 갱신. 실패 시 로그인 페이지로 리다이렉트 |
| **Fake Door** | 이메일 형식 오류 | 클라이언트 + 서버 양쪽에서 이메일 정규식 검증 |

---

## 11. 개발 환경 셋업 가이드

### 11-1. 사전 요구사항

```bash
Node.js >= 20.x
Python >= 3.12
pnpm (패키지 매니저)
Git
```

### 11-2. 프론트엔드 셋업

```bash
cd CatchWave
pnpm create next-app@latest . --typescript --tailwind --eslint --app --src-dir
pnpm add @supabase/supabase-js @supabase/ssr swr
pnpm dlx shadcn@latest init
```

### 11-3. 크롤러 셋업

```bash
cd crawler
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 11-4. `requirements.txt`

```
google-generativeai>=0.8.0
supabase>=2.0.0
feedparser>=6.0.0
requests>=2.31.0
beautifulsoup4>=4.12.0
python-dotenv>=1.0.0
```

---

## 12. TypeScript 타입 정의

```typescript
// src/lib/types.ts

export interface Article {
  id: string;
  title: string;
  url: string;
  source: string;
  ai_summary: string;
  tags: string[];
  thumbnail_url: string | null;
  published_at: string;
  created_at: string;
}

export interface Profile {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  focus_keywords: string[];
  created_at: string;
}

export interface Comment {
  id: string;
  article_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  profiles?: Pick<Profile, 'name' | 'avatar_url'>;  // JOIN 결과
}

export interface Scrap {
  id: string;
  article_id: string;
  user_id: string;
  memo: string;
  created_at: string;
  articles?: Article;  // JOIN 결과
}

export interface ActivityLog {
  id: string;
  user_id: string | null;
  action_type: 'view' | 'comment' | 'scrap';
  article_id: string;
  keyword: string | null;
  created_at: string;
}

export interface EmailLead {
  id: string;
  email: string;
  source_button: string;
  user_id: string | null;
  created_at: string;
}

export interface HotKeyword {
  keyword: string;
  count: number;
  unique_users: number;
}

export interface TrendingArticle extends Article {
  view_count: number;
  comment_count: number;
  scrap_count: number;
  score: number;
}
```

---

## 13. 개발 단계별 기술 체크리스트

> PRD 14. 개발 우선순위와 1:1 매핑

| 단계 | 작업 | 기술 산출물 | 완료 기준 |
|------|------|-----------|----------|
| **1** | Next.js 초기 세팅 + DESIGN.md | `package.json`, Shadcn 설치, 레이아웃, DESIGN.md 적용 | `pnpm dev` 실행 시 빈 페이지 정상 렌더링 |
| **2** | Supabase 스키마 + 연동 | 6개 테이블 + RLS + 뷰 + 트리거 생성, `lib/supabase/` 클라이언트 | Supabase Dashboard에서 테이블 확인 + 프론트 연결 테스트 |
| **3** | Google OAuth 로그인 | Auth 콜백, 미들웨어, 로그인 페이지, `useAuth` 훅 | 로그인 → profiles 자동 생성 → 세션 유지 확인 |
| **4** | 크롤링 파이프라인 | `crawler/` 전체, GitHub Actions yml | `workflow_dispatch`로 수동 실행 → DB에 기사 적재 확인 |
| **5** | 메인 페이지 | `page.tsx` (ISR), `ArticleCard`, 태그 필터, 페이지네이션 | Mock 데이터 또는 실제 기사가 카드 형태로 렌더링 |
| **6** | 기사 상세 + 댓글 | `article/[id]/page.tsx`, `CommentSection`, Activity Log 기록 | 기사 열람 + 댓글 CRUD + 조회 로그 기록 확인 |
| **7** | 대시보드 | `dashboard/page.tsx`, `KeywordCloud`, `TrendRanking` | 키워드 클라우드 + 인기 기사 Top 5 렌더링 |
| **8** | Fake Door | `FakeDoor` 컴포넌트, `/api/lead` Route Handler | 비로그인/로그인 분기 동작 + email_leads 테이블 적재 확인 |
| **9** | 마이페이지 | `mypage/page.tsx`, 키워드 편집기, 스크랩 리스트 | 키워드 저장 + 스크랩 목록 조회 확인 |
