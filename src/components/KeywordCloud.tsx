import type { HotKeyword } from "@/lib/types";

interface KeywordCloudProps {
  keywords: HotKeyword[];
}

export default function KeywordCloud({ keywords }: KeywordCloudProps) {
  if (keywords.length === 0) {
    return (
      <div className="rounded-xl bg-white dark:bg-gray-900 p-6 border border-gray-200 dark:border-gray-800">
        <h2
          className="font-semibold text-gray-900 dark:text-gray-100"
          style={{ fontSize: "24px", lineHeight: 1.25, letterSpacing: "-0.96px" }}
        >
          핫 키워드
        </h2>
        <p className="mt-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
          아직 데이터가 충분하지 않습니다.
        </p>
      </div>
    );
  }

  const sorted = [...keywords].sort((a, b) => b.count - a.count);

  function getStyle(index: number): { bg: string; text: string; fontSize: string } {
    if (index < 5) return { bg: "#0066FF", text: "#ffffff", fontSize: "16px" };
    if (index < 15) return { bg: "#EFF6FF", text: "#1D4ED8", fontSize: "14px" };
    return { bg: "#f5f5f5", text: "#404040", fontSize: "12px" };
  }

  return (
    <div className="rounded-xl bg-white dark:bg-gray-900 p-6 border border-gray-200 dark:border-gray-800">
      <h2
        className="font-semibold text-gray-900 dark:text-gray-100"
        style={{ fontSize: "24px", lineHeight: 1.25, letterSpacing: "-0.96px" }}
      >
        핫 키워드
      </h2>
      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
        최근 7일간 가장 많이 언급된 키워드
      </p>
      <div className="mt-4 flex flex-wrap gap-2 py-2">
        {sorted.map((kw, i) => {
          const style = getStyle(i);
          return (
            <span
              key={kw.keyword}
              className="inline-flex items-center rounded-full px-3 py-1 font-medium transition-transform duration-150 hover:scale-105 cursor-default"
              style={{
                backgroundColor: style.bg,
                color: style.text,
                fontSize: style.fontSize,
              }}
              title={`${kw.count}회 (${kw.unique_users}명)`}
            >
              {kw.keyword}
            </span>
          );
        })}
      </div>
    </div>
  );
}
