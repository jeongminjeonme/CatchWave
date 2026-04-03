# 아키텍처

## 시스템 구조
```
[사용자 브라우저]
       │ HTTPS
[Vercel — Next.js App Router]
       │ supabase-js (anon key)        ← ISR 캐싱 + SWR
[Supabase Free — PostgreSQL + Auth]
       ▲ service_role key
[GitHub Actions — Python 크롤러 + Gemini Flash]
       ▲ API
[외부 소스 — 네이버 뉴스 API, 기업마당, RSS 피드, HTML]
```

## 디렉토리 구조
```
CatchWave/
├── .github/workflows/crawl.yml      # 크롤링 Cron (매일 KST 03:00)
├── crawler/                          # Python 크롤링 파이프라인
│   ├── main.py                       # 엔트리포인트
│   ├── utils.py                      # URL 정규화 등 유틸
│   ├── sources/                      # 소스별 크롤러 모듈
│   ├── summarizer.py                 # Gemini Flash 요약기
│   └── db.py                         # Supabase 적재
├── src/app/                          # Next.js 페이지 (5개)
│   ├── page.tsx                      # 메인 (ISR)
│   ├── article/[id]/page.tsx         # 기사 상세 (SSR)
│   ├── dashboard/page.tsx            # 대시보드 (ISR)
│   ├── mypage/page.tsx               # 마이페이지 (SSR, 인증 필요)
│   └── auth/                         # 로그인 + OAuth 콜백
├── src/components/                   # UI 컴포넌트 (10개)
├── src/lib/supabase/                 # Supabase 클라이언트 (client/server/middleware)
├── src/hooks/                        # SWR 커스텀 훅
├── DESIGN.md                         # 디자인 시스템 명세
├── CLAUDE.md                         # 하네스 마스터 지시서
└── context/                          # 거버넌스 문서
```

## 기술 스택 상세
| 기술 | 버전/티어 | 역할 |
|------|----------|------|
| Next.js | 15.x (App Router) | SSR/ISR 프론트엔드 |
| Tailwind CSS | 4.x | 유틸리티 스타일링 |
| Shadcn/ui | latest | 엔터프라이즈 UI 컴포넌트 |
| Supabase | Free Tier | PostgreSQL + Auth + RLS |
| Python | 3.12 | 크롤링 스크립트 |
| google-generativeai | 0.8+ | Gemini Flash API |
| feedparser | 6.x | RSS 피드 파싱 |
| GitHub Actions | Free (2,000분/월) | Cron 기반 크롤링 자동화 |

## 핵심 모듈 역할
| 모듈 | 책임 |
|------|------|
| `src/app/page.tsx` | 메인 브리핑 리스트 (ISR 300초) |
| `src/app/article/[id]/page.tsx` | 기사 상세 + 댓글 + Fake Door |
| `src/components/FakeDoor.tsx` | Pro 블러 영역 + 이메일 리드 수집 UX |
| `src/lib/supabase/server.ts` | 서버 컴포넌트용 Supabase 클라이언트 |
| `crawler/main.py` | 크롤링 파이프라인 오케스트레이터 |
| `crawler/summarizer.py` | Gemini Flash 호출 + 노이즈 필터링 |
| `crawler/utils.py` | URL 정규화 (추적 파라미터 제거) |
