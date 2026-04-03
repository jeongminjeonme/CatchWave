// DESIGN.md 섹션 2: Tag Colors (키워드 태그용)
// 기술: 파란, 정책: 노란, 기업/기타: 초록

const TECH_TAGS = new Set([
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
]);

const POLICY_TAGS = new Set(["정부지원사업", "규제/인증"]);

export function getTagColor(tag: string): { bg: string; text: string } {
  if (TECH_TAGS.has(tag)) return { bg: "#EFF6FF", text: "#1D4ED8" };
  if (POLICY_TAGS.has(tag)) return { bg: "#FEF3C7", text: "#92400E" };
  return { bg: "#F0FDF4", text: "#166534" };
}
