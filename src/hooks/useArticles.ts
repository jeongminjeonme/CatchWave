"use client";

import useSWR from "swr";
import { createClient } from "@/lib/supabase/client";

export function useScrap(articleId: string, userId: string | undefined) {
  const supabase = createClient();

  const { data, mutate } = useSWR(
    userId ? `scrap-${articleId}-${userId}` : null,
    async () => {
      const { data } = await supabase
        .from("scraps")
        .select("id")
        .eq("article_id", articleId)
        .eq("user_id", userId!)
        .maybeSingle();
      return data;
    }
  );

  const isScraped = !!data;

  const toggle = async () => {
    if (!userId) return;

    if (isScraped && data) {
      await supabase.from("scraps").delete().eq("id", data.id);
    } else {
      await supabase
        .from("scraps")
        .insert({ article_id: articleId, user_id: userId });

      // activity log: scrap
      await supabase.from("activity_logs").insert({
        user_id: userId,
        action_type: "scrap",
        article_id: articleId,
      });
    }
    mutate();
  };

  return { isScraped, toggle };
}
