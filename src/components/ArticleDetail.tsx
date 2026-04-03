import type { Article } from "@/lib/types";
import { getTagColor } from "@/lib/tag-colors";

const SOURCE_LABELS: Record<string, string> = {
  naver: "네이버",
  bizinfo: "비즈인포",
  hellot: "헬로티",
  fa_journal: "FA저널",
  robot_news: "로봇신문",
  ai_times: "AI타임스",
  zdnet: "ZDNet",
  smart_factory: "스마트공장",
  k_startup: "K-스타트업",
};

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}.${month}.${day}`;
}

export default function ArticleDetail({ article }: { article: Article }) {
  return (
    <article className="rounded-xl bg-white dark:bg-gray-900 p-6 sm:p-8 border border-gray-200 dark:border-gray-800">
      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
        <span className="rounded-full bg-gray-100 dark:bg-gray-800 px-2.5 py-0.5 font-medium text-gray-700 dark:text-gray-300">
          {SOURCE_LABELS[article.source] ?? article.source}
        </span>
        <time dateTime={article.published_at}>
          {formatDate(article.published_at)}
        </time>
      </div>

      <h1
        className="mt-4 font-bold text-gray-900 dark:text-gray-100"
        style={{ fontSize: "36px", lineHeight: 1.1, letterSpacing: "-1.8px" }}
      >
        {article.title}
      </h1>

      {article.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {article.tags.map((tag) => {
            const color = getTagColor(tag);
            return (
              <span
                key={tag}
                className="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium"
                style={{ backgroundColor: color.bg, color: color.text }}
              >
                {tag}
              </span>
            );
          })}
        </div>
      )}

      {article.ai_summary && (
        <section className="mt-6">
          <h2
            className="font-semibold text-gray-500 dark:text-gray-400 uppercase"
            style={{ fontSize: "12px", letterSpacing: "0.05em" }}
          >
            AI 요약
          </h2>
          <p
            className="mt-2 whitespace-pre-line text-gray-700 dark:text-gray-300"
            style={{ fontSize: "16px", lineHeight: 1.6 }}
          >
            {article.ai_summary}
          </p>
        </section>
      )}

      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-800">
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0066FF] hover:underline"
        >
          원문 보기
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
            />
          </svg>
        </a>
      </div>
    </article>
  );
}
