export const ARTICLE_SOURCES = [
  "naver",
  "bizinfo",
  "hellot",
  "fa_journal",
  "robot_news",
  "ai_times",
  "zdnet",
  "smart_factory",
  "k_startup",
] as const;

export type ArticleSource = (typeof ARTICLE_SOURCES)[number];

export const FOCUS_KEYWORD_OPTIONS = [
  "스마트팩토리",
  "비전AI",
  "예지보전",
  "로보틱스",
  "디지털트윈",
  "MES",
  "ERP",
  "SCM",
  "PLM",
  "IoT/IIoT",
  "엣지컴퓨팅",
  "AMR/AGV",
  "자동화설비",
  "에너지관리",
  "품질관리",
  "생성형AI",
  "정부지원사업",
  "규제/인증",
] as const;

export const ISR_REVALIDATE = {
  MAIN: 300, // 5분
  DASHBOARD: 600, // 10분
} as const;

export const PAGINATION = {
  ARTICLES_PER_PAGE: 20,
} as const;
