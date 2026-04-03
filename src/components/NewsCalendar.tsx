"use client";

import { useState } from "react";
import type { Article } from "@/lib/types";

interface NewsCalendarProps {
  articles: Article[];
  selectedDate: string | null;
  onDateSelect: (date: string | null) => void;
  isPro: boolean;
}

function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatShortDate(date: Date): string {
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

const DAY_NAMES = ["일", "월", "화", "수", "목", "금", "토"];

export default function NewsCalendar({
  articles,
  selectedDate,
  onDateSelect,
  isPro,
}: NewsCalendarProps) {
  const [showProModal, setShowProModal] = useState(false);

  const today = new Date();
  const days: Date[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    days.push(d);
  }

  // Count articles per date
  const countByDate = new Map<string, number>();
  for (const a of articles) {
    const key = a.published_at.slice(0, 10);
    countByDate.set(key, (countByDate.get(key) || 0) + 1);
  }

  const freeLimit = 3; // Free users can access last 3 days

  return (
    <>
      <div className="flex gap-1.5 overflow-x-auto pb-2">
        <button
          onClick={() => onDateSelect(null)}
          className={`flex shrink-0 flex-col items-center rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
            selectedDate === null
              ? "bg-[#0066FF] text-white"
              : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
          }`}
        >
          <span className="text-[10px] opacity-70">전체</span>
          <span className="mt-0.5 text-sm font-bold">ALL</span>
        </button>

        {days.map((day, idx) => {
          const key = formatDateKey(day);
          const count = countByDate.get(key) ?? 0;
          const isSelected = selectedDate === key;
          const daysAgo = 6 - idx;
          const isLocked = !isPro && daysAgo >= freeLimit;
          const isToday = idx === days.length - 1;

          return (
            <button
              key={key}
              onClick={() => {
                if (isLocked) {
                  setShowProModal(true);
                  return;
                }
                onDateSelect(isSelected ? null : key);
              }}
              className={`flex shrink-0 flex-col items-center rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                isSelected
                  ? "bg-[#0066FF] text-white"
                  : isLocked
                  ? "bg-gray-50 dark:bg-gray-800/50 text-gray-400 dark:text-gray-600 cursor-not-allowed"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
              }`}
            >
              <span className="text-[10px] opacity-70">
                {DAY_NAMES[day.getDay()]}
                {isToday && " (오늘)"}
              </span>
              <span className="mt-0.5 text-sm font-bold">
                {formatShortDate(day)}
              </span>
              <span className="mt-0.5 text-[10px] opacity-60">
                {isLocked ? "Pro" : `${count}건`}
              </span>
            </button>
          );
        })}
      </div>

      {showProModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="mx-4 w-full max-w-sm rounded-xl bg-white dark:bg-gray-900 p-6 border border-gray-200 dark:border-gray-800 shadow-xl">
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-lg">
              Pro 구독으로 30일 뉴스 열람
            </h3>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              무료 사용자는 최근 3일 뉴스만 열람할 수 있습니다.
              Pro 구독 시 최대 30일 이전 기사까지 확인하세요.
            </p>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => setShowProModal(false)}
                className="flex-1 rounded-lg bg-[#0066FF] py-2.5 text-sm font-medium text-white hover:bg-[#0052cc] transition-colors"
              >
                Pro 알림 신청
              </button>
              <button
                onClick={() => setShowProModal(false)}
                className="rounded-lg bg-gray-100 dark:bg-gray-800 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
