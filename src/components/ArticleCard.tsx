import Link from "next/link";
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

export default function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="group rounded-xl bg-white dark:bg-gray-900 p-5 transition-all duration-150 hover:-translate-y-px border border-gray-200 dark:border-gray-800 hover:shadow-md">
      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
        <span className="rounded-full bg-gray-100 dark:bg-gray-800 px-2.5 py-0.5 font-medium text-gray-700 dark:text-gray-300">
          {SOURCE_LABELS[article.source] ?? article.source}
        </span>
        <time dateTime={article.published_at}>
          {formatDate(article.published_at)}
        </time>
      </div>

      <Link href={`/article/${article.id}`} className="mt-3 block">
        <h2
          className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-[#0066FF] transition-colors duration-150"
          style={{ fontSize: "18px", lineHeight: 1.4, letterSpacing: "-0.36px" }}
        >
          {article.title}
        </h2>
      </Link>

      {article.ai_summary && (
        <p
          className="mt-2 line-clamp-3 text-gray-700 dark:text-gray-300"
          style={{ fontSize: "16px", lineHeight: 1.6 }}
        >
          {article.ai_summary}
        </p>
      )}

      {article.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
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
    </article>
  );
}
