# Design System: CatchWave

> Vercel 디자인 시스템을 기반으로, B2B 산업 뉴스 플랫폼에 맞게 커스터마이징.

## 1. Visual Theme & Atmosphere

CatchWave는 스마트팩토리·AX/DX 전문가를 위한 산업 인텔리전스 허브이다. Vercel의 미니멀리즘 철학을 계승하되, 데이터 대시보드와 뉴스 카드에 적합한 정보 밀도를 유지한다. 순백(`#ffffff`) 캔버스에 근흑(`#0a0a0a`) 텍스트, 그리고 브랜드 블루(`#0066FF`) 악센트로 신뢰감과 전문성을 전달한다.

**핵심 특징:**
- Geist Sans/Mono 폰트 시스템 (Vercel 동일)
- Shadow-as-border 방법론: `box-shadow: 0px 0px 0px 1px rgba(0,0,0,0.08)` — CSS border 대신 사용
- 뉴스 카드 중심의 스캔 가능한(Scannable) 레이아웃
- 3가지 워크플로우 색상: Catch Blue, Wave Teal, Alert Red

## 2. Color Palette & Roles

### Brand Colors
- **CatchWave Blue** (`#0066FF`): 주요 CTA, 링크, 활성 상태. 신뢰와 전문성.
- **Wave Teal** (`#06B6D4`): 대시보드 차트, 키워드 클라우드 강조.
- **Alert Red** (`#EF4444`): 긴급 뉴스, 에러 상태, 경고.

### Primary
- **Near Black** (`#0a0a0a`): 헤드라인, 기사 제목. 순수 블랙보다 부드러운 인상.
- **Pure White** (`#ffffff`): 페이지 배경, 카드 표면.
- **Dark Surface** (`#171717`): 다크 모드 배경 (Phase 2).

### Neutral Scale
| Token | Hex | 역할 |
|-------|-----|------|
| Gray 900 | `#0a0a0a` | 기사 제목, 주요 텍스트 |
| Gray 700 | `#404040` | 본문 텍스트, 기사 요약 |
| Gray 500 | `#737373` | 보조 텍스트, 출처, 날짜 |
| Gray 300 | `#d4d4d4` | 비활성 요소, 디바이더 |
| Gray 100 | `#f5f5f5` | 카드 호버, 배경 틴트 |
| Gray 50  | `#fafafa` | 대시보드 배경, 섹션 구분 |

### Semantic Colors
- **Success** (`#22C55E`): 긍정 트렌드, 성공 피드백
- **Warning** (`#F59E0B`): 주의 필요, 정부 지원사업 마감 임박
- **Info** (`#3B82F6`): 정보성 배지, 툴팁

### Tag Colors (키워드 태그용)
| 태그 종류 | 배경 | 텍스트 |
|----------|------|--------|
| 기술 (비전AI, 로보틱스 등) | `#EFF6FF` | `#1D4ED8` |
| 정책 (지원사업, 규제 등) | `#FEF3C7` | `#92400E` |
| 기업 (경쟁사, 벤더 등) | `#F0FDF4` | `#166534` |

### Shadows & Depth
- **Border Shadow**: `rgba(0, 0, 0, 0.08) 0px 0px 0px 1px` — 카드/버튼 기본 테두리
- **Card Elevation**: `rgba(0,0,0,0.08) 0px 0px 0px 1px, rgba(0,0,0,0.04) 0px 2px 4px`
- **Card Hover**: `rgba(0,0,0,0.08) 0px 0px 0px 1px, rgba(0,0,0,0.06) 0px 4px 12px`
- **Fake Door Blur**: `backdrop-filter: blur(8px)` + 반투명 오버레이

## 3. Typography Rules

### Font Family
- **Primary**: `Geist`, fallback: `system-ui, -apple-system, sans-serif`
- **Monospace**: `Geist Mono`, fallback: `ui-monospace, monospace`
- **OpenType**: `"liga"` 전역 활성화

### Hierarchy

| 역할 | 크기 | 굵기 | 행간 | 자간 | 용도 |
|------|------|------|------|------|------|
| Page Title | 36px | 700 | 1.1 | -1.8px | 페이지 대제목 ("오늘의 AX 브리핑") |
| Section Title | 24px | 600 | 1.25 | -0.96px | 섹션 제목 ("핫 키워드", "인기 기사") |
| Article Title | 18px | 600 | 1.4 | -0.36px | 뉴스 카드 기사 제목 |
| Body | 16px | 400 | 1.6 | normal | 기사 요약, 댓글 본문 |
| Body Small | 14px | 400 | 1.5 | normal | 출처, 날짜, 버튼 텍스트 |
| Caption | 12px | 500 | 1.33 | normal | 태그, 배지, 메타 정보 |
| Mono Label | 12px (Mono) | 500 | 1.0 | normal | 키워드 라벨, 데이터 수치 |

## 4. Component Stylings

### 뉴스 카드 (ArticleCard)
```
배경: #ffffff
테두리: shadow-border (rgba(0,0,0,0.08) 0px 0px 0px 1px)
라운딩: 12px
패딩: 20px
호버: shadow 강화 + translateY(-1px)
구조:
  ┌─────────────────────────────┐
  │ [출처 배지]        [날짜]   │
  │                             │
  │ 기사 제목 (18px/600)        │
  │                             │
  │ AI 3줄 요약 (16px/400)      │
  │ 최대 3줄, 말줄임 처리       │
  │                             │
  │ [태그1] [태그2] [태그3]     │
  │                    [댓글 N] │
  └─────────────────────────────┘
```

### Fake Door 블러 영역
```
배경: linear-gradient(to bottom, transparent, rgba(255,255,255,0.8))
블러: backdrop-filter: blur(8px)
오버레이 텍스트: "AI 심층 분석" (24px/600, Gray 700)
CTA 버튼: CatchWave Blue 배경, 흰색 텍스트, 8px 라운딩
구조:
  ┌─────────────────────────────┐
  │ ░░░ 블러 처리된 텍스트 ░░░  │
  │ ░░░░░░░░░░░░░░░░░░░░░░░░░  │
  │                             │
  │    Pro 요금제로 잠금해제     │
  │    [ AI 심층 분석 보기 ]     │
  └─────────────────────────────┘
```

### 키워드 클라우드 (Dashboard)
```
컨테이너: Gray 50 배경, 12px 라운딩, 24px 패딩
키워드: pill 형태 (9999px 라운딩)
  - 1~5위: CatchWave Blue 배경, 흰색 텍스트, 16px
  - 6~15위: Blue 100 배경, Blue 700 텍스트, 14px
  - 16~30위: Gray 100 배경, Gray 700 텍스트, 12px
간격: 8px gap (flex-wrap)
```

### 댓글 (CommentItem)
```
구조:
  ┌─────────────────────────────┐
  │ [아바타] 이름  ·  2시간 전  │
  │ 댓글 본문 텍스트            │
  │                [수정][삭제] │  ← 본인만 표시
  └─────────────────────────────┘
  디바이더: 1px solid Gray 100
```

### 버튼
| 종류 | 배경 | 텍스트 | 라운딩 | 용도 |
|------|------|--------|--------|------|
| Primary | `#0066FF` | `#ffffff` | 8px | CTA ("로그인", "Pro 잠금해제") |
| Secondary | `#ffffff` | `#0a0a0a` | 8px | 보조 ("원문 보기", "스크랩") |
| Ghost | transparent | `#737373` | 8px | 텍스트 링크형 ("더보기") |
| Tag | 색상별 배경 | 색상별 텍스트 | 9999px | 키워드 태그 |

### 네비게이션 (Navbar)
```
높이: 56px
배경: #ffffff + shadow-border 하단
구조:
  [CatchWave 로고]  [브리핑] [대시보드]  ...  [로그인/아바타]
폰트: 14px/500
활성 메뉴: CatchWave Blue 텍스트 + 하단 2px 인디케이터
```

## 5. Layout Principles

### Spacing
- Base: 4px
- Scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64px
- 카드 간 간격: 16px
- 섹션 간 간격: 48px (모바일: 32px)

### Grid
- 최대 너비: 1200px (중앙 정렬)
- 메인 피드: 단일 컬럼 (카드 리스트)
- 대시보드: 2컬럼 그리드 (키워드 클라우드 | 랭킹)
- 기사 상세: 단일 컬럼, 최대 720px (가독성)

### 모바일 우선
- 김팀장의 출근길 시나리오: 모바일 웹에서 3분 만에 브리핑 확인
- 카드 리스트: 세로 스크롤, 한 손 조작 최적화
- 터치 타겟: 최소 44px

## 6. Depth & Elevation

| 레벨 | 처리 | 용도 |
|------|------|------|
| Level 0 | 그림자 없음 | 페이지 배경 |
| Level 1 | `rgba(0,0,0,0.08) 0px 0px 0px 1px` | 카드 기본, 입력 필드 |
| Level 2 | Level 1 + `rgba(0,0,0,0.04) 0px 2px 4px` | 카드 호버, 드롭다운 |
| Level 3 | Level 1 + `rgba(0,0,0,0.06) 0px 4px 12px` | 모달, Fake Door 팝업 |
| Blur | `backdrop-filter: blur(8px)` | Fake Door 블러 영역 |

## 7. Do's and Don'ts

### Do
- 뉴스 카드는 스캔 가능하게: 제목(굵게) → 요약(본문) → 태그(색상) 시각적 계층
- Shadow-as-border 일관 사용 (CSS border 금지)
- 태그 색상으로 기술/정책/기업 카테고리 즉시 구분
- 출근길 3분 시나리오 최적화: 핵심 정보가 스크롤 없이 보여야 함
- 모바일 퍼스트: 카드 터치 영역 44px 이상

### Don't
- 기사 요약 3줄 초과 금지 — `line-clamp: 3` 필수
- 색상 남용 금지 — 브랜드 블루 + 중성 그레이가 90%, 색상은 태그/배지에만
- 다크 모드 MVP에서 구현 금지 — Phase 2
- 애니메이션 과다 사용 금지 — 호버 transition만 (`150ms ease`)
- 커스텀 스크롤바 금지 — 시스템 기본 유지

## 8. Responsive Behavior

| 뷰포트 | 너비 | 변경 사항 |
|--------|------|----------|
| Mobile | < 640px | 단일 컬럼, 패딩 16px, 카드 풀너비 |
| Tablet | 640–1024px | 대시보드 2컬럼, 패딩 24px |
| Desktop | > 1024px | 최대 1200px, 패딩 32px |

- 네비게이션: 데스크탑 수평 → 모바일 햄버거 메뉴
- 대시보드 위젯: 데스크탑 나란히 → 모바일 세로 스택
- 키워드 클라우드: 크기 변경 없이 flex-wrap

## 9. Agent Prompt Guide

### Quick Reference
```
브랜드 블루: #0066FF
배경: #ffffff
제목 텍스트: #0a0a0a
본문 텍스트: #404040
보조 텍스트: #737373
카드 테두리: rgba(0,0,0,0.08) 0px 0px 0px 1px
포커스 링: 0 0 0 2px #0066FF
폰트: Geist Sans / Geist Mono
```

### 컴포넌트 프롬프트 예시
- "뉴스 카드: 흰 배경, shadow-border, 12px 라운딩. 상단에 출처 배지(pill, 12px), 제목 18px/600 #0a0a0a, 요약 16px/400 #404040 line-clamp-3, 하단 태그 pills."
- "Fake Door: 블러 오버레이 backdrop-filter blur(8px), 중앙에 잠금 아이콘 + 'AI 심층 분석' 24px/600, CTA 버튼 #0066FF 배경 흰 텍스트 8px 라운딩."
- "대시보드 키워드 클라우드: #fafafa 배경, pill 키워드들 flex-wrap gap-8px. 1~5위 #0066FF 배경 흰 텍스트, 6~15위 #EFF6FF 배경 #1D4ED8 텍스트."
