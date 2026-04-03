"use client";

import { useAuth } from "@/hooks/useAuth";
import { useLike } from "@/hooks/useLike";

interface LikeButtonProps {
  articleId: string;
}

export default function LikeButton({ articleId }: LikeButtonProps) {
  const { user } = useAuth();
  const { isLiked, likeCount, toggle } = useLike(articleId, user?.id);

  const handleClick = () => {
    if (!user) {
      window.location.href = `/auth/login?redirectTo=/article/${articleId}`;
      return;
    }
    toggle();
  };

  return (
    <button
      onClick={handleClick}
      className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors duration-150 border ${
        isLiked
          ? "bg-red-50 dark:bg-red-950 text-red-500 border-red-200 dark:border-red-800"
          : "bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
      }`}
    >
      <svg
        className="h-4 w-4"
        fill={isLiked ? "currentColor" : "none"}
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
      좋아요{likeCount > 0 && ` ${likeCount}`}
    </button>
  );
}
