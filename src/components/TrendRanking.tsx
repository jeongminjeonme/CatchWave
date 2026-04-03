import Link from "next/link";
import type { TrendingArticle } from "@/lib/types";

interface TrendRankingProps {
  articles: TrendingArticle[];
}

export default function TrendRanking({ articles }: TrendRankingProps) {
  if (articles.length === 0) {
    return (
      <div className="rounded-xl bg-white dark:bg-gray-900 p-6 border border-gray-200 dark:border-gray-800">
        <h2
          className="font-semibold text-gray-900 dark:text-gray-100"
          style={{ fontSize: "24px", lineHeight: 1.25, letterSpacing: "-0.96px" }}
        >
          관심도 랭킹
        </h2>
        <p className="mt-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
          아직 데이터가 충분하지 않습니다.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-white dark:bg-gray-900 p-6 border border-gray-200 dark:border-gray-800">
      <h2
        className="font-semibold text-gray-900 dark:text-gray-100"
        style={{ fontSize: "24px", lineHeight: 1.25, letterSpacing: "-0.96px" }}
      >
        관심도 랭킹
      </h2>
      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
        조회·댓글·스크랩 기반 인기 기사 Top {articles.length}
      </p>
      <ol className="mt-4 space-y-3">
        {articles.map((article, index) => (
          <li key={article.id} className="flex gap-3">
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                index < 3
                  ? "bg-[#0066FF] text-white"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400"
              }`}
            >
              {index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <Link
                href={`/article/${article.id}`}
                className="line-clamp-1 text-sm font-medium text-gray-900 dark:text-gray-100 hover:text-[#0066FF] transition-colors duration-150"
              >
                {article.title}
              </Link>
              <div className="mt-0.5 flex gap-3 text-xs text-gray-500 dark:text-gray-400">
                <span>조회 {article.view_count}</span>
                <span>댓글 {article.comment_count}</span>
                <span>스크랩 {article.scrap_count}</span>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
