# 진행 상황

## 로드맵
- [x] Phase 0: FDE 인터뷰 및 설계 확정
- [x] Phase 1: PRD + TRD 작성
- [x] Phase 2: 하네스 환경 구축
- [ ] Phase 3: MVP 핵심 기능 구현 (9단계)
- [ ] Phase 4: QA 및 피드백 반영
- [ ] Phase 5: 배포 및 런칭

## MVP 개발 체크리스트 (9단계)
```
[1] → [2] → [3] ─┬→ [6] → [8] Fake Door
                  │
            [4] ──┤→ [7] 대시보드
            [5] ──┘
                        → [9] 마이페이지
```

- [ ] **Step 1**: Next.js 프로젝트 초기 세팅 + DESIGN.md 적용
- [ ] **Step 2**: Supabase 스키마 설계 + 연동 (6개 테이블 + RLS + 뷰 + 트리거)
- [ ] **Step 3**: Google OAuth 로그인 (Supabase Auth + 미들웨어)
- [ ] **Step 4**: GitHub Actions 크롤링 파이프라인 (Gemini Flash) ← *Step 5와 병렬 가능*
- [ ] **Step 5**: 메인 페이지 — 브리핑 리스트 (ISR, Mock 데이터) ← *Step 4와 병렬 가능*
- [ ] **Step 6**: 기사 상세 + 댓글 기능 (의존: Step 3, 5)
- [ ] **Step 7**: 대시보드 — 키워드 클라우드 + 랭킹 (의존: Step 5)
- [ ] **Step 8**: Fake Door — Pro 버튼 + 이메일 수집 (의존: Step 5, 6)
- [ ] **Step 9**: 마이페이지 — 키워드 설정 + 스크랩 (의존: Step 3, 6) *시간 부족 시 스펙 아웃 가능*

## 현재 활성 작업
- [x] /init-app 하네스 환경 구축 완료
- [ ] Step 1 대기 중

## 블로커
- 없음
