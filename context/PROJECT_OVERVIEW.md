# CatchWave — 프로젝트 개요

## 한 줄 요약
스마트팩토리·AX/DX 종사자를 위한 **AI 기반 산업 뉴스 큐레이션 + 집단지성 커뮤니티 플랫폼**.

## 배경 및 동기
스마트팩토리, 자동화 설비, 제조 AI(AX/DX) 전환을 추진하는 기업과 임직원들은 매일 쏟아지는 기술 뉴스, 정부 지원사업 공고, 경쟁사 동향을 찾아 정리하는 데 막대한 시간을 소비한다. 발견한 정보는 개인 메신저에서 휘발되어 사내 자산으로 축적되지 못하며, 시장 변화에 대한 의사결정이 항상 늦다.

## 3대 Pain Point
1. **AX/DX 정보 과부하** — 진짜 기술을 찾을 시간이 없다
2. **IT-OT 사일로** — 신기술 정보가 도입 논의로 이어지지 않는다
3. **DX 전략 대응 지연** — 경쟁사/정부 동향 파악이 항상 한 발 늦다

## MVP 핵심 기능
1. **AI 3줄 요약 브리핑** — Gemini Flash 기반, 매일 새벽 자동 크롤링+요약
2. **기본 게시판 + 단순 댓글** — 기사 하단 텍스트 댓글 (대댓글/멘션 없음)
3. **기본 대시보드** — 핫 키워드 클라우드 + 사내 관심도 랭킹

## 기술 스택 (제로 코스트)
| 레이어 | 기술 | 비용 |
|--------|------|------|
| Frontend | Next.js App Router + Tailwind + Shadcn/ui | Vercel 무료 |
| DB/Auth | Supabase Free (PostgreSQL + Google OAuth) | $0 |
| 데이터 페칭 | ISR 캐싱 + SWR | $0 |
| AI Pipeline | GitHub Actions Cron + Gemini 1.5 Flash | $0 |
| **월 총비용** | | **$0** |

## 제약 사항
- Realtime 웹소켓 없음 (SWR polling)
- Google OAuth 단일 로그인 (SSO/SAML은 Phase 2)
- 결제 미구현 (Fake Door 이메일 수집으로 시장성 검증)
- 원문 저장 금지 (3줄 요약 + 아웃링크)

## 상세 문서
- `context/PRD.md` — 전체 요구사항 (14개 섹션)
- `context/TRD.md` — 기술 설계서 (13개 섹션)
