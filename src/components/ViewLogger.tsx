"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface ViewLoggerProps {
  articleId: string;
  tags: string[];
}

export default function ViewLogger({ articleId, tags }: ViewLoggerProps) {
  const { user } = useAuth();

  useEffect(() => {
    const supabase = createClient();
    const keyword = tags[0] ?? null;

    supabase.from("activity_logs").insert({
      user_id: user?.id ?? null,
      action_type: "view",
      article_id: articleId,
      keyword,
    });
  }, [articleId, tags, user]);

  return null;
}
