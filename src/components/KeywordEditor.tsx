"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { FOCUS_KEYWORD_OPTIONS } from "@/lib/constants";

interface KeywordEditorProps {
  userId: string;
  initialKeywords: string[];
}

export default function KeywordEditor({
  userId,
  initialKeywords,
}: KeywordEditorProps) {
  const [selected, setSelected] = useState<Set<string>>(
    new Set(initialKeywords)
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const toggle = (keyword: string) => {
    const next = new Set(selected);
    if (next.has(keyword)) {
      next.delete(keyword);
    } else {
      next.add(keyword);
    }
    setSelected(next);
    setSaved(false);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const supabase = createClient();
      await supabase
        .from("profiles")
        .update({ focus_keywords: Array.from(selected) })
        .eq("id", userId);
      setSaved(true);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2">
        {FOCUS_KEYWORD_OPTIONS.map((keyword) => {
          const isActive = selected.has(keyword);
          return (
            <button
              key={keyword}
              onClick={() => toggle(keyword)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors duration-150 ${
                isActive
                  ? "bg-[#0066FF] text-white"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
              }`}
            >
              {keyword}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="rounded-lg bg-[#0066FF] px-5 py-2 text-sm font-medium text-white hover:bg-[#0052cc] disabled:opacity-50 transition-colors duration-150"
        >
          {isSaving ? "저장 중..." : "저장"}
        </button>
        {saved && (
          <span className="text-sm text-green-700 dark:text-green-400">저장되었습니다.</span>
        )}
      </div>
    </div>
  );
}
