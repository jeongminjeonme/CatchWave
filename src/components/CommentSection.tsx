"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useComments } from "@/hooks/useComments";
import { createClient } from "@/lib/supabase/client";
import CommentItem from "./CommentItem";

interface CommentSectionProps {
  articleId: string;
}

export default function CommentSection({ articleId }: CommentSectionProps) {
  const { user, loading: authLoading } = useAuth();
  const { comments, isLoading, addComment, updateComment, deleteComment } =
    useComments(articleId);
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !user) return;

    setIsSubmitting(true);
    try {
      await addComment(newComment.trim(), user.id);

      // activity log: comment
      const supabase = createClient();
      await supabase.from("activity_logs").insert({
        user_id: user.id,
        action_type: "comment",
        article_id: articleId,
      });

      setNewComment("");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mt-6 rounded-xl bg-white dark:bg-gray-900 p-6 shadow-sm sm:p-8 border border-gray-200 dark:border-gray-800">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
        댓글 {comments.length > 0 && `(${comments.length})`}
      </h2>

      {authLoading ? (
        <div className="mt-4 h-24 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800" />
      ) : user ? (
        <form onSubmit={handleSubmit} className="mt-4">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="의견을 남겨보세요..."
            className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-3 text-sm text-gray-900 dark:text-gray-100 placeholder:text-muted-foreground focus:border-[#0066FF] focus:outline-none focus:ring-1 focus:ring-[#0066FF]"
            rows={3}
            maxLength={2000}
          />
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {newComment.length}/2000
            </span>
            <button
              type="submit"
              disabled={isSubmitting || !newComment.trim()}
              className="rounded-lg bg-[#0066FF] px-4 py-2 text-sm font-medium text-white hover:bg-[#0052cc] disabled:opacity-50 transition-colors"
            >
              작성
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-4 rounded-lg bg-gray-50 dark:bg-gray-800 p-4 text-center">
          <p className="text-sm text-muted-foreground">
            댓글을 작성하려면{" "}
            <Link
              href={`/auth/login?redirectTo=/article/${articleId}`}
              className="font-medium text-[#0066FF] hover:underline"
            >
              로그인
            </Link>
            이 필요합니다.
          </p>
        </div>
      )}

      <div className="mt-4 divide-y divide-gray-200 dark:divide-gray-800">
        {isLoading ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            댓글을 불러오는 중...
          </div>
        ) : comments.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            아직 댓글이 없습니다. 첫 번째 의견을 남겨보세요!
          </div>
        ) : (
          comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              isOwner={user?.id === comment.user_id}
              onUpdate={updateComment}
              onDelete={deleteComment}
            />
          ))
        )}
      </div>
    </section>
  );
}
