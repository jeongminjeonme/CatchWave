# 아키텍처 결정 기록 (ADR)

| 날짜 | 결정 | 근거 | 영향 범위 |
|------|------|------|-----------|
| 2026-04-03 | 기술 스택: Next.js + Supabase + GitHub Actions + Gemini Flash | 제로 코스트 MVP. SSR 대시보드, 무료 BaaS, 무료 AI API | 전체 프로젝트 |
| 2026-04-03 | Realtime 웹소켓 제거 → ISR + SWR polling | Supabase Free CCU 200 한계. SWR polling으로 CCU 카운트 회피 | 게시판, 대시보드 |
| 2026-04-03 | MVP 가지치기 (멘션, SSO, 벤더태그, AI 심층분석 삭제) | "뉴스가 올라오고 사람들이 읽는가?"만 검증. 부가 기능은 Phase 2 | 전체 기능 범위 |
| 2026-04-03 | 결제 미구현 → Fake Door 테스트 | 시장성을 이메일 리드($0)로 검증. Stripe 연동은 리드 500명 달성 시 | 비즈니스 모델 |
| 2026-04-03 | FastAPI 서버 제거 → GitHub Actions Cron | 별도 서버 비용 $0. 무료 월 2,000분으로 일 300건 크롤링 충분 | AI 파이프라인 |
| 2026-04-03 | OpenAI GPT-4o → Google Gemini 1.5 Flash 무료 | 일 1,500회 무료. 3줄 요약 품질 충분. 월 $0 | AI 파이프라인 |
| 2026-04-03 | Article URL에 UNIQUE + URL 정규화 로직 | 네이버 뉴스 ?sid=, &utm_source= 등 추적 파라미터로 중복 수집 방지 | 크롤러, DB |
| 2026-04-03 | Supabase RLS 필수 적용 (테이블별 CRUD 권한) | 클라이언트 직접 DB 접근 구조에서 악의적 DELETE/UPDATE 차단 | DB 보안 |
| 2026-04-03 | Email Lead: 로그인 유저 자동 수집 / 비로그인 수동 입력 UX 분기 | 로그인 유저의 이메일 재입력 마찰 제거 → 전환율 극대화 | Fake Door UX |
| 2026-04-03 | Materialized View 미적용 (일반 VIEW 유지) | MVP 규모(월 3만 행)에서 불필요. pg_cron은 Supabase Free 미지원 | 대시보드 성능 |
| 2026-04-03 | Activity Log: 비로그인 view도 기록 (user_id nullable) | DAU 측정(KPI)에 비로그인 조회 추적 필요 | 대시보드, KPI |
| 2026-04-03 | 하네스 거버넌스 체계 적용 | 맥락 휘발 방지 및 품질 보증. 커밋 시 DECISIONS/SESSION_LOG 강제 | 개발 프로세스 |
