# 아키텍처

## 시스템 구조
```
[사용자 브라우저]
       │ HTTPS
[Vercel — Next.js 16 App Router]
       │ supabase-js (anon key)        ← ISR 캐싱 + SWR
[Supabase Free — PostgreSQL + Auth + RLS]
       ▲ service_role key
[GitHub Actions — Python 크롤러 + Gemini Flash]
       ▲ API
[외부 소스 — 네이버 뉴스 API, RSS 피드 5개]
```

## 디렉토리 구조 (실제)
```
CatchWave/
├── .github/workflows/crawl.yml       # 크롤링 Cron (매일 KST 03:00)
├── crawler/                           # Python 크롤링 파이프라인
│   ├── main.py                        # 오케스트레이터
│   ├── utils.py                       # URL 정규화
│   ├── summarizer.py                  # Gemini Flash 요약
│   ├── db.py                          # Supabase 적재
│   ├── requirements.txt
│   └── sources/
│       ├── naver_news.py              # 네이버 뉴스 API
│       └── rss_feeds.py               # RSS 5개 소스
├── src/
│   ├── app/
│   │   ├── layout.tsx                 # 루트 레이아웃 (Navbar + Footer)
│   │   ├── page.tsx                   # 메인 브리핑 (ISR 300s)
│   │   ├── article/[id]/page.tsx      # 기사 상세 (SSR)
│   │   ├── dashboard/page.tsx         # 대시보드 (ISR 600s)
│   │   ├── mypage/page.tsx            # 마이페이지 (SSR, 인증 필요)
│   │   ├── auth/login/page.tsx        # 로그인
│   │   ├── auth/callback/route.ts     # OAuth 콜백
│   │   └── api/lead/route.ts          # Fake Door 이메일 수집 API
│   ├── components/                    # UI 컴포넌트 (15개)
│   │   ├── Navbar.tsx, Footer.tsx
│   │   ├── ArticleCard.tsx, ArticleList.tsx, ArticleDetail.tsx
│   │   ├── CommentSection.tsx, CommentItem.tsx
│   │   ├── TagFilter.tsx, KeywordCloud.tsx, TrendRanking.tsx
│   │   ├── FakeDoor.tsx, ScrapButton.tsx, ScrapList.tsx
│   │   ├── KeywordEditor.tsx, ViewLogger.tsx
│   │   └── ui/button.tsx              # Shadcn
│   ├── hooks/
│   │   ├── useAuth.ts                 # 인증 상태
│   │   ├── useComments.ts             # 댓글 CRUD (SWR)
│   │   └── useArticles.ts            # 스크랩 토글 (SWR)
│   ├── lib/
│   │   ├── supabase/                  # client.ts, server.ts, middleware.ts
│   │   ├── types.ts                   # 8개 인터페이스
│   │   ├── constants.ts               # 소스, 키워드, ISR 상수
│   │   ├── tag-colors.ts              # 태그 카테고리별 색상
│   │   └── utils.ts                   # cn() 유틸 (Shadcn)
│   └── middleware.ts                  # Auth 세션 갱신
├── supabase/
│   ├── config.toml                    # Supabase 로컬 설정
│   └── migrations/001_init.sql        # DB 스키마 (6테이블+RLS+뷰+트리거)
├── CLAUDE.md, DESIGN.md
└── context/                           # 거버넌스 문서
```

## 기술 스택
| 기술 | 버전 | 역할 |
|------|------|------|
| Next.js | 16.x | SSR/ISR 프론트엔드 |
| React | 19.x | UI 라이브러리 |
| Tailwind CSS | 4.x | 스타일링 |
| Supabase | Free (서울 리전) | DB + Auth + RLS |
| Python | 3.12 | 크롤러 |
| Gemini Flash | 2.0 | AI 요약 |
| GitHub Actions | Free | 크롤링 자동화 |

## 외부 서비스 연결 정보
| 서비스 | 식별자 |
|--------|--------|
| Supabase | `jkpbujhjtzjjcetvxzex` (서울) |
| Google Cloud | `catchwave-mvp` |
| GitHub | `jeongminjeonme/CatchWave` |
