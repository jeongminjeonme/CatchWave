"use client";

import { useState } from "react";
import type { Article } from "@/lib/types";
import NewsCalendar from "@/components/NewsCalendar";
import TagFilter from "@/components/TagFilter";
import ArticleCard from "@/components/ArticleCard";

interface BriefingClientProps {
  articles: Article[];
}

export default function BriefingClient({ articles }: BriefingClientProps) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(10);

  // Filter by date first
  const dateFiltered = selectedDate
    ? articles.filter((a) => a.published_at.startsWith(selectedDate))
    : articles;

  // Then filter by tag/source
  const hasTags = dateFiltered.some((a) => a.tags && a.tags.length > 0);
  const filteredArticles = selectedFilter
    ? hasTags
      ? dateFiltered.filter((a) => a.tags?.includes(selectedFilter))
      : dateFiltered.filter((a) => a.source === selectedFilter)
    : dateFiltered;

  const visibleArticles = filteredArticles.slice(0, visibleCount);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <section className="mb-6">
        <h1
          className="font-bold text-gray-900 dark:text-gray-100"
          style={{ fontSize: "36px", lineHeight: 1.1, letterSpacing: "-1.8px" }}
        >
          오늘의 AX 브리핑
        </h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          AI가 요약한 최신 산업 뉴스를 확인하세요
        </p>
      </section>

      <section className="mb-4" aria-label="날짜 선택">
        <NewsCalendar
          articles={articles}
          selectedDate={selectedDate}
          onDateSelect={(d) => {
            setSelectedDate(d);
            setSelectedFilter(null);
            setVisibleCount(10);
          }}
          isPro={false}
        />
      </section>

      <section className="mb-4" aria-label="필터">
        <TagFilter
          selectedTag={selectedFilter}
          onTagSelect={(tag) => {
            setSelectedFilter(tag);
            setVisibleCount(10);
          }}
          articles={dateFiltered}
        />
      </section>

      <section className="flex flex-col gap-4">
        {filteredArticles.length === 0 ? (
          <p className="py-16 text-center text-gray-500 dark:text-gray-400">
            기사가 없습니다
          </p>
        ) : (
          visibleArticles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))
        )}
        {visibleCount < filteredArticles.length && (
          <button
            onClick={() => setVisibleCount((prev) => prev + 10)}
            className="mx-auto mt-4 rounded-lg bg-gray-100 dark:bg-gray-800 px-6 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            더보기 ({filteredArticles.length - visibleCount}건 남음)
          </button>
        )}
      </section>
    </div>
  );
}
