"use client";

import type { Article } from "@/lib/types";

const SOURCE_DISPLAY: Record<string, string> = { naver: "네이버" };

interface TagFilterProps {
  selectedTag: string | null;
  onTagSelect: (tag: string | null) => void;
  articles: Article[];
}

export default function TagFilter({ selectedTag, onTagSelect, articles }: TagFilterProps) {
  const tagCounts = new Map<string, number>();
  for (const a of articles) {
    for (const tag of (a.tags ?? [])) {
      tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
    }
  }

  const hasTags = tagCounts.size > 0;

  const sourceCounts = new Map<string, number>();
  if (!hasTags) {
    for (const a of articles) {
      sourceCounts.set(a.source, (sourceCounts.get(a.source) || 0) + 1);
    }
  }

  const filters = hasTags
    ? Array.from(tagCounts.entries()).sort((a, b) => b[1] - a[1])
    : Array.from(sourceCounts.entries()).sort((a, b) => b[1] - a[1]);

  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onTagSelect(null)}
        className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
          selectedTag === null
            ? "bg-[#0066FF] text-white"
            : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
        }`}
      >
        전체
      </button>
      {filters.map(([label, count]) => (
        <button
          key={label}
          onClick={() => onTagSelect(label)}
          className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
            selectedTag === label
              ? "bg-[#0066FF] text-white"
              : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
          }`}
        >
          {SOURCE_DISPLAY[label] ?? label}
          <span className="ml-1 text-xs opacity-60">{count}</span>
        </button>
      ))}
    </div>
  );
}
