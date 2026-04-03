"use client";

import useSWR from "swr";
import { createClient } from "@/lib/supabase/client";

export function useLike(articleId: string, userId: string | undefined) {
  const supabase = createClient();

  const { data: likeData, mutate: mutateLike } = useSWR(
    userId ? `like-${articleId}-${userId}` : null,
    async () => {
      const { data } = await supabase
        .from("likes")
        .select("id")
        .eq("article_id", articleId)
        .eq("user_id", userId!)
        .maybeSingle();
      return data;
    }
  );

  const { data: countData, mutate: mutateCount } = useSWR(
    `like-count-${articleId}`,
    async () => {
      const { count } = await supabase
        .from("likes")
        .select("*", { count: "exact", head: true })
        .eq("article_id", articleId);
      return count ?? 0;
    }
  );

  const isLiked = !!likeData;
  const likeCount = countData ?? 0;

  const toggle = async () => {
    if (!userId) return;

    if (isLiked && likeData) {
      const { error } = await supabase.from("likes").delete().eq("id", likeData.id);
      if (error) {
        console.error("Like delete failed:", error);
        return;
      }
    } else {
      const { error } = await supabase
        .from("likes")
        .insert({ article_id: articleId, user_id: userId });
      if (error) {
        console.error("Like insert failed:", error);
        return;
      }

      await supabase.from("activity_logs").insert({
        user_id: userId,
        action_type: "like",
        article_id: articleId,
      });
    }
    mutateLike();
    mutateCount();
  };

  return { isLiked, likeCount, toggle };
}
