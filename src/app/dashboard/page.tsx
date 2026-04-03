import { createClient } from "@/lib/supabase/server";
import type { HotKeyword, TrendingArticle } from "@/lib/types";
import KeywordCloud from "@/components/KeywordCloud";
import TrendCard from "@/components/TrendCard";

export const revalidate = 600;

const MOCK_KEYWORDS: HotKeyword[] = [
  { keyword: "스마트팩토리", count: 45, unique_users: 30 },
  { keyword: "비전AI", count: 32, unique_users: 22 },
  { keyword: "예지보전", count: 28, unique_users: 18 },
  { keyword: "디지털트윈", count: 24, unique_users: 16 },
  { keyword: "로보틱스", count: 20, unique_users: 14 },
  { keyword: "MES", count: 18, unique_users: 12 },
  { keyword: "생성형AI", count: 16, unique_users: 11 },
  { keyword: "IoT/IIoT", count: 14, unique_users: 10 },
  { keyword: "AMR/AGV", count: 12, unique_users: 8 },
  { keyword: "품질관리", count: 10, unique_users: 7 },
  { keyword: "에너지관리", count: 8, unique_users: 6 },
  { keyword: "정부지원사업", count: 6, unique_users: 5 },
];

const MOCK_TRENDING: TrendingArticle[] = [
  {
    id: "mock-1",
    title: "스마트팩토리 도입 기업, 생산성 30% 향상 사례 발표",
    url: "https://example.com/1",
    source: "naver",
    ai_summary: "",
    tags: ["스마트팩토리"],
    thumbnail_url: null,
    published_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    view_count: 120,
    comment_count: 15,
    scrap_count: 8,
    like_count: 12,
    share_count: 3,
    score: 205,
  },
  {
    id: "mock-2",
    title: "비전AI 기반 품질 검사 시스템, 반도체 불량률 90% 절감",
    url: "https://example.com/2",
    source: "ai_times",
    ai_summary: "",
    tags: ["비전AI"],
    thumbnail_url: null,
    published_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    view_count: 95,
    comment_count: 12,
    scrap_count: 6,
    like_count: 8,
    share_count: 2,
    score: 161,
  },
  {
    id: "mock-3",
    title: "디지털트윈으로 공장 가동률 15% 개선한 사례",
    url: "https://example.com/3",
    source: "hellot",
    ai_summary: "",
    tags: ["디지털트윈"],
    thumbnail_url: null,
    published_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    view_count: 78,
    comment_count: 8,
    scrap_count: 5,
    like_count: 6,
    share_count: 1,
    score: 127,
  },
  {
    id: "mock-4",
    title: "AMR/AGV 도입 물류센터, 인건비 40% 절감 효과",
    url: "https://example.com/4",
    source: "robot_news",
    ai_summary: "",
    tags: ["AMR/AGV"],
    thumbnail_url: null,
    published_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    view_count: 65,
    comment_count: 6,
    scrap_count: 4,
    like_count: 5,
    share_count: 1,
    score: 103,
  },
  {
    id: "mock-5",
    title: "생성형AI, 제조업 MES 데이터 분석에 혁신을 가져오다",
    url: "https://example.com/5",
    source: "zdnet",
    ai_summary: "",
    tags: ["생성형AI"],
    thumbnail_url: null,
    published_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    view_count: 52,
    comment_count: 4,
    scrap_count: 3,
    like_count: 4,
    share_count: 0,
    score: 79,
  },
  {
    id: "mock-6",
    title: "산업용 IoT 센서 시장 2026년 전망: 연평균 성장률 12%",
    url: "https://example.com/6",
    source: "fa_journal",
    ai_summary: "",
    tags: ["IoT/IIoT"],
    thumbnail_url: null,
    published_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    view_count: 48,
    comment_count: 3,
    scrap_count: 2,
    like_count: 3,
    share_count: 0,
    score: 69,
  },
];

export default async function DashboardPage() {
  const supabase = await createClient();

  const [{ data: keywords }, { data: trending }] = await Promise.all([
    supabase.from("hot_keywords").select(),
    supabase.from("trending_articles").select(),
  ]);

  const displayKeywords: HotKeyword[] =
    keywords && keywords.length > 0 ? (keywords as HotKeyword[]) : MOCK_KEYWORDS;

  const displayTrending: TrendingArticle[] =
    trending && trending.length > 0
      ? (trending as TrendingArticle[])
      : MOCK_TRENDING;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <section className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">대시보드</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          최근 7일간 AX/DX 뉴스 트렌드를 한눈에
        </p>
      </section>

      {/* Hot Keywords - full width */}
      <section className="mb-8">
        <KeywordCloud keywords={displayKeywords} />
      </section>

      {/* Trending Cards Grid */}
      <section>
        <h2 className="font-semibold text-gray-900 dark:text-gray-100 text-xl mb-4">
          트렌딩 뉴스
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {displayTrending.map((article) => (
            <TrendCard key={article.id} article={article} />
          ))}
        </div>
      </section>
    </div>
  );
}
