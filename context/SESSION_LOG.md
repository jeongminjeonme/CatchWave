# 세션 기록

> 최신 세션이 맨 위. 역순 누적.

---

## 2026-04-03 (세션 5) — QA 8건 버그 수정 + AI 백필

**수행 작업**: v2 QA에서 발견된 8건 이슈 전부 수정
1. 랜딩 CTA 로그인 분기 (page.tsx에 getUser 추가)
2. AI 심층분석 15개 무료 (AiAnalysis.tsx 신규, localStorage 카운트)
3. Gemini API 키 교체 + gemini-2.5-flash로 모델 변경 + 백필 스크립트
4. TrendCard 썸네일 폴백 개선 (소스명+제목 텍스트, SOURCE 키 한국어 매칭)
5. 좋아요 버튼 에러 핸들링 추가 (useLike.ts)
6. 다크모드 수정 (globals.css custom-variant + layout.tsx body bg 제거)
7. 브리핑 10개씩 페이지네이션 (더보기 버튼)
8. 소스 필터 null-safe 수정 (tags?. + 소스 라벨 매핑)

**산출물**: AiAnalysis.tsx, backfill_summaries.py 신규. 9파일 수정. 빌드 통과.
**백필 결과**: 오늘 19건 요약 완료 (gemini-2.5-flash 일일 20회 제한), 나머지 ~227건은 크롤러 cron으로 매일 점진 처리
**다음 할 일**: Vercel 배포 + GitHub Secrets 설정

---

## 2026-04-03 (세션 4) — v2 리디자인 (6 Step)

**수행 작업**: v2 전체 리디자인 구현 (댓글 버그 수정, DB 확장, 다크모드, 좋아요+공유, 랜딩+브리핑+캘린더, 대시보드 SNS)
- likes/shares 테이블 + trending_articles 뷰 확장
- ThemeProvider + 15개 컴포넌트 다크모드 마이그레이션
- SocialBar (좋아요+공유+스크랩) korea.kr 스타일
- 랜딩 페이지 (Hero+Features+Schedule+후기+CTA)
- /briefing 분리 + NewsCalendar + Pro 게이트
- 대시보드 TrendCard SNS 카드 그리드

**산출물**: 10 신규 파일 + 22 수정 파일. 빌드 통과.

---

## 2026-04-03 (세션 3) — MVP 전체 구현

**수행 작업**: Step 3~9 전체 구현 + 디자인 리뷰 수정
- Supabase 프로젝트 생성 (CLI) + DB 마이그레이션
- Google Cloud OAuth 자격증명 설정
- Step 3: OAuth 로그인 → Step 4+5: 크롤러+메인 페이지 (병렬) → Step 6~9: 순차 구현
- DESIGN.md 대비 디자인 수정 (shadow-as-border, 태그 색상 분류, 타이포그래피)

**산출물**: MVP 30+ 파일, Supabase 프로젝트 `jkpbujhjtzjjcetvxzex`, GCP `catchwave-mvp`

---

## 2026-04-03 (세션 2) — Git + Step 2

**수행 작업**: GitHub 레포 생성 + push, Step 2 (Supabase 스키마 + 클라이언트)

**산출물**: GitHub `jeongminjeonme/CatchWave`, DB 마이그레이션 SQL, Supabase 클라이언트 3종

---

## 2026-04-03 (세션 1) — 프로젝트 초기화

**수행 작업**: FDE 인터뷰 → 설계 검증 → PRD/TRD 작성 → 하네스 환경 구축 → Step 1

**산출물**: PRD (23KB), TRD (34KB), DESIGN.md, 하네스 문서 6종, Next.js 초기 세팅
