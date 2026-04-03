"use client";

import { useAuth } from "@/hooks/useAuth";
import { useScrap } from "@/hooks/useArticles";
import Link from "next/link";

interface ScrapButtonProps {
  articleId: string;
}

export default function ScrapButton({ articleId }: ScrapButtonProps) {
  const { user } = useAuth();
  const { isScraped, toggle } = useScrap(articleId, user?.id);

  if (!user) {
    return (
      <Link
        href={`/auth/login?redirectTo=/article/${articleId}`}
        className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors duration-150 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
        </svg>
        스크랩
      </Link>
    );
  }

  return (
    <button
      onClick={toggle}
      className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors duration-150 border ${
        isScraped
          ? "bg-[#0066FF] text-white border-[#0066FF]"
          : "bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700"
      }`}
    >
      <svg
        className="h-4 w-4"
        fill={isScraped ? "currentColor" : "none"}
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
      </svg>
      {isScraped ? "스크랩됨" : "스크랩"}
    </button>
  );
}
