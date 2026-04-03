# 아키텍처 결정 기록 (ADR)

| 날짜 | 결정 | 근거 | 영향 |
|------|------|------|------|
| 2026-04-03 | 기술 스택: Next.js + Supabase + GitHub Actions + Gemini Flash | 제로 코스트 MVP ($0/월) | 전체 |
| 2026-04-03 | Realtime 웹소켓 제거 → ISR + SWR polling | Supabase Free CCU 200 한계 | 게시판, 대시보드 |
| 2026-04-03 | MVP 가지치기 (멘션, SSO, 벤더태그, AI 심층분석 삭제) | 핵심 가설만 검증 | 기능 범위 |
| 2026-04-03 | 결제 미구현 → Fake Door 이메일 리드 | $0으로 시장성 검증 | 비즈니스 모델 |
| 2026-04-03 | FastAPI 제거 → GitHub Actions Cron | 서버 비용 $0 | AI 파이프라인 |
| 2026-04-03 | OpenAI → Gemini 1.5 Flash 무료 | 일 1,500회 무료, 품질 충분 | AI 파이프라인 |
| 2026-04-03 | URL UNIQUE + 정규화 (추적 파라미터 제거) | 중복 크롤링 방지 | 크롤러, DB |
| 2026-04-03 | Supabase RLS 필수 (테이블별 CRUD 권한) | 클라이언트 직접 DB 접근 보안 | DB 보안 |
| 2026-04-03 | Fake Door UX: 로그인=자동 / 비로그인=수동 | 전환율 극대화 | Fake Door |
| 2026-04-03 | Materialized View 미적용 (일반 VIEW) | MVP 규모에서 불필요 | 대시보드 성능 |
| 2026-04-03 | Activity Log: 비로그인 view도 기록 | DAU 측정(KPI) 필요 | 대시보드, KPI |
| 2026-04-03 | 하네스 거버넌스 체계 적용 | 맥락 휘발 방지 | 개발 프로세스 |
| 2026-04-03 | Gemini 2.0-flash → 2.5-flash 변경 | 2.0-flash free tier 쿼터 0, 2.5-flash 정상 동작 | AI 파이프라인 |
| 2026-04-03 | AI 심층분석 15개 무료 (localStorage 카운트) | Pro 전환 유도 + 무료 체험 제공 | FakeDoor → AiAnalysis |
| 2026-04-03 | 다크모드: @custom-variant dark 셀렉터 수정 | shadcn CSS 호환성 + .dark 자체 포함 필요 | 전체 UI |
| 2026-04-03 | 메인 피드: 단일 컬럼 레이아웃 | DESIGN.md scannability 원칙 | 메인 페이지 UI |
| 2026-04-03 | 태그 색상 3분류 (기술/정책/기업) | 시각적 카테고리 구분 | 전체 태그 UI |
