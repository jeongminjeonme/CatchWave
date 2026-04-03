"use client";

import { useState } from "react";
import type { Article } from "@/lib/types";
import TagFilter from "@/components/TagFilter";
import ArticleCard from "@/components/ArticleCard";

interface ArticleListProps {
  articles: Article[];
}

export default function ArticleList({ articles }: ArticleListProps) {
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);

  const hasTags = articles.some((a) => a.tags.length > 0);

  const filteredArticles = selectedFilter
    ? hasTags
      ? articles.filter((a) => a.tags.includes(selectedFilter))
      : articles.filter((a) => a.source === selectedFilter)
    : articles;

  return (
    <>
      <section aria-label="필터">
        <TagFilter
          selectedTag={selectedFilter}
          onTagSelect={setSelectedFilter}
          articles={articles}
        />
      </section>

      <section className="mt-6 flex flex-col gap-4">
        {filteredArticles.length === 0 ? (
          <p className="py-16 text-center text-gray-500 dark:text-gray-400">기사가 없습니다</p>
        ) : (
          filteredArticles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))
        )}
      </section>
    </>
  );
}
