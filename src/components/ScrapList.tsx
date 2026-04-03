"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { Scrap } from "@/lib/types";
import { getTagColor } from "@/lib/tag-colors";

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}.${month}.${day}`;
}

interface ScrapListProps {
  initialScraps: Scrap[];
  userId: string;
}

export default function ScrapList({ initialScraps, userId }: ScrapListProps) {
  const [scraps, setScraps] = useState(initialScraps);

  const handleRemove = async (scrapId: string) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("scraps")
      .delete()
      .eq("id", scrapId);
    if (!error) {
      setScraps((prev) => prev.filter((s) => s.id !== scrapId));
    }
  };

  if (scraps.length === 0) {
    return (
      <div className="mt-4 py-12 text-center text-sm text-gray-500 dark:text-gray-400">
        아직 스크랩한 기사가 없습니다.
      </div>
    );
  }

  return (
    <div className="mt-4 flex flex-col gap-3">
      {scraps.map((scrap) => {
        const article = scrap.articles;
        if (!article) return null;

        return (
          <div
            key={scrap.id}
            className="rounded-xl bg-white dark:bg-gray-900 p-5 transition-all duration-150 hover:-translate-y-px border border-gray-200 dark:border-gray-800 hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <Link
                  href={`/article/${article.id}`}
                  className="font-semibold text-gray-900 dark:text-gray-100 hover:text-[#0066FF] transition-colors duration-150"
                  style={{
                    fontSize: "18px",
                    lineHeight: 1.4,
                    letterSpacing: "-0.36px",
                  }}
                >
                  {article.title}
                </Link>
                <p
                  className="mt-1 line-clamp-2 text-gray-700 dark:text-gray-300"
                  style={{ fontSize: "14px", lineHeight: 1.5 }}
                >
                  {article.ai_summary}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {article.tags.map((tag) => {
                    const color = getTagColor(tag);
                    return (
                      <span
                        key={tag}
                        className="inline-flex rounded-full px-2 py-0.5 text-xs font-medium"
                        style={{
                          backgroundColor: color.bg,
                          color: color.text,
                        }}
                      >
                        {tag}
                      </span>
                    );
                  })}
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    스크랩 {formatDate(scrap.created_at)}
                  </span>
                </div>
              </div>
              <button
                onClick={() => handleRemove(scrap.id)}
                className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-red-500 transition-colors duration-150"
              >
                삭제
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
