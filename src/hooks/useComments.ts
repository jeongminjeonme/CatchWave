"use client";

import useSWR from "swr";
import { createClient } from "@/lib/supabase/client";
import type { Comment } from "@/lib/types";

export function useComments(articleId: string) {
  const supabase = createClient();

  const { data, error, isLoading, mutate } = useSWR<Comment[]>(
    `comments-${articleId}`,
    async () => {
      const { data, error } = await supabase
        .from("comments")
        .select("*, profiles(name, avatar_url)")
        .eq("article_id", articleId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data as Comment[];
    },
    { errorRetryCount: 3 }
  );

  const addComment = async (content: string, userId: string) => {
    const { error } = await supabase
      .from("comments")
      .insert({ article_id: articleId, user_id: userId, content });
    if (error) throw error;
    mutate();
  };

  const updateComment = async (commentId: string, content: string) => {
    const { error } = await supabase
      .from("comments")
      .update({ content, updated_at: new Date().toISOString() })
      .eq("id", commentId);
    if (error) throw error;
    mutate();
  };

  const deleteComment = async (commentId: string) => {
    const { error } = await supabase
      .from("comments")
      .delete()
      .eq("id", commentId);
    if (error) throw error;
    mutate();
  };

  return {
    comments: data ?? [],
    isLoading,
    error,
    addComment,
    updateComment,
    deleteComment,
  };
}
