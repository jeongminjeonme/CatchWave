# 진행 상황

## 로드맵
- [x] Phase 0: FDE 인터뷰 및 설계 확정
- [x] Phase 1: PRD + TRD 작성
- [x] Phase 2: 하네스 환경 구축
- [x] Phase 3: MVP 핵심 기능 구현 (9단계 전체 완료)
- [x] Phase 4: QA 및 피드백 반영 (v2 리디자인 + 8건 버그 수정 완료)
- [ ] Phase 5: 배포 및 런칭

## MVP 개발 체크리스트 — 전체 완료 ✓
- [x] Step 1: Next.js 초기 세팅 + DESIGN.md
- [x] Step 2: Supabase 스키마 + 연동 (6테이블 + RLS + 뷰 + 트리거)
- [x] Step 3: Google OAuth 로그인
- [x] Step 4: 크롤링 파이프라인 (Python + GitHub Actions)
- [x] Step 5: 메인 페이지 (ISR + 태그 필터)
- [x] Step 6: 기사 상세 + 댓글 CRUD
- [x] Step 7: 대시보드 (키워드 클라우드 + 랭킹)
- [x] Step 8: Fake Door (블러 + 이메일 수집)
- [x] Step 9: 마이페이지 (키워드 설정 + 스크랩)

## v2 리디자인 체크리스트 — 전체 완료 ✓
- [x] 댓글 로그인 인식 버그 수정 (getUser→getSession)
- [x] DB 스키마 확장 (likes, shares, Pro tier, trending view)
- [x] 다크/라이트 모드 (ThemeProvider + 15 컴포넌트)
- [x] 좋아요 + 공유 + 소셜 버튼 바
- [x] 랜딩 페이지 + 브리핑 분리 + 캘린더 + Pro 게이트
- [x] 대시보드 SNS 리디자인 + 크롤러 썸네일

## v2.1 QA 버그 수정 — 전체 완료 ✓
- [x] #1 랜딩 CTA 로그인 분기
- [x] #2 AI 심층분석 15개 무료
- [x] #3 Gemini API 키 교체 + gemini-2.5-flash + 백필 (실행 중)
- [x] #4 TrendCard 썸네일 폴백 개선
- [x] #5 좋아요 버튼 에러 핸들링
- [x] #6 다크모드 CSS 수정
- [x] #7 브리핑 페이지네이션
- [x] #8 소스 필터 null-safe

## 현재 활성 작업
- [x] AI 백필 실행 중 (240개 기사, gemini-2.5-flash)
- [ ] Vercel 배포
- [ ] GitHub Secrets 설정 (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, GEMINI_API_KEY, NAVER_CLIENT_ID, NAVER_CLIENT_SECRET)
- [ ] GitHub Actions 크롤러 cron 활성화

## 블로커
- 없음
