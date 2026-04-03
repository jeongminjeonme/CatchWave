# CatchWave — 마스터 지시서

이 프로젝트는 하네스 엔지니어링 거버넌스 체계로 관리됩니다.

## 프로젝트 요약
스마트팩토리·AX/DX 종사자를 위한 AI 기반 산업 뉴스 큐레이션 + 집단지성 커뮤니티.
제로 코스트($0/월): Next.js + Supabase Free + GitHub Actions + Gemini Flash.

## 세션 시작 프로토콜 (필수)
1. `context/` 디렉토리의 모든 .md 파일을 읽는다.
2. 사용자에게 "지난 세션 요약 + 현재 상태"를 1~2문장으로 보고한다.
3. `context/PROGRESS.md`의 활성 작업과 블로커를 확인한다.
4. 맥락을 완전히 파악하기 전에는 코드를 한 줄도 수정하지 않는다.

## 세션 종료 프로토콜 (필수)
1. `context/PROGRESS.md` 체크리스트를 업데이트한다.
2. `context/SESSION_LOG.md` 맨 위에 오늘 세션 기록을 추가한다.
3. 새로운 아키텍처 결정이 있었으면 `context/DECISIONS.md`에 추가한다.

## 작업 중 트리거
- 아키텍처 변경 발생 → `context/ARCHITECTURE.md` 즉시 업데이트
- 중요 결정 발생 → `context/DECISIONS.md`에 즉시 기록
- 실수 수정 시 → `context/DECISIONS.md`에 "수정" 항목으로 기록

## 핵심 참조 문서
- `context/PRD.md` — 전체 요구사항 (14개 섹션, 23KB)
- `context/TRD.md` — 기술 설계서 (13개 섹션, 34KB)
- 위 두 문서가 기능/기술 판단의 최종 권위(Source of Truth)

## 코딩 원칙
- 단일 책임 원칙(SRP) 준수
- 작업 범위 외 핵심 모듈 수정 금지
- `context/` 상태를 확인하지 않고 Drive-by Rewrite 금지
- Supabase RLS 정책은 PRD 8장의 보안 요구사항을 반드시 준수
- 환경 변수 하드코딩 절대 금지 (TRD 8장 참조)

## 개발 순서 (터미널별 분리)
각 Step을 별도 터미널에서 수행. 완료 후 /clear.
의존성 그래프: 1→2→3→(4∥5)→6→7→8→9
상세: `context/PROGRESS.md` 참조
