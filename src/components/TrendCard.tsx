import Link from "next/link";
import type { TrendingArticle } from "@/lib/types";

const SOURCE_LABELS: Record<string, string> = {
  naver: "네이버",
  "FA저널": "FA저널",
  "로봇신문": "로봇신문",
  "AI타임스": "AI타임스",
  "헬로티": "헬로티",
  ZDNet: "ZDNet",
};

const SOURCE_GRADIENTS: Record<string, string> = {
  naver: "from-green-500 to-green-600",
  "FA저널": "from-blue-500 to-blue-700",
  "로봇신문": "from-emerald-500 to-emerald-700",
  "AI타임스": "from-violet-500 to-violet-700",
  "헬로티": "from-orange-500 to-orange-700",
  ZDNet: "from-red-500 to-red-700",
};

function timeAgo(dateString: string): string {
  const diff = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "방금 전";
  if (minutes < 60) return `${minutes}분 전`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  return `${days}일 전`;
}

interface TrendCardProps {
  article: TrendingArticle;
}

export default function TrendCard({ article }: TrendCardProps) {
  const sourceKey = article.source ?? "";
  const gradient = SOURCE_GRADIENTS[sourceKey] ?? "from-gray-500 to-gray-700";
  const sourceName = SOURCE_LABELS[sourceKey] ?? sourceKey ?? "뉴스";

  return (
    <Link
      href={`/article/${article.id}`}
      className="group block overflow-hidden rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 transition-all duration-200 hover:shadow-lg hover:scale-[1.02]"
    >
      {/* Thumbnail or gradient fallback */}
      <div className="relative aspect-video overflow-hidden">
        {article.thumbnail_url ? (
          <img
            src={article.thumbnail_url}
            alt=""
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${gradient} px-4`}>
            <span className="text-xs font-medium text-white/60 uppercase tracking-wider">{sourceName}</span>
            <span className="mt-2 text-center text-sm font-semibold text-white/90 line-clamp-3 leading-snug">{article.title}</span>
          </div>
        )}
        <div className="absolute left-2 top-2">
          <span className="rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
            {sourceName}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="line-clamp-2 text-sm font-semibold text-gray-900 dark:text-gray-100 group-hover:text-[#0066FF] transition-colors">
          {article.title}
        </h3>
        <div className="mt-3 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <div className="flex gap-3">
            <span className="flex items-center gap-1">
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
              {article.like_count || 0}
            </span>
            <span className="flex items-center gap-1">
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
              {article.comment_count}
            </span>
            <span className="flex items-center gap-1">
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
              {article.view_count}
            </span>
          </div>
          <span>{timeAgo(article.published_at)}</span>
        </div>
      </div>
    </Link>
  );
}
