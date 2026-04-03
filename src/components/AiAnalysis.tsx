"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";

interface AiAnalysisProps {
  articleId: string;
  aiSummary: string | null;
}

function ProGateSection() {
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const handleSubmit = async () => {
    if (!user && (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user ? undefined : email,
          source_button: "pro_unlock",
        }),
      });
      const data = await res.json();
      setResult(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mt-6">
      <div className="relative overflow-hidden rounded-xl bg-white dark:bg-gray-900 p-6 sm:p-8 border border-gray-200 dark:border-gray-800">
        <div className="select-none" style={{ filter: "blur(8px)" }}>
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-lg">
            AI 심층 분석 리포트
          </h3>
          <p
            className="mt-2 text-gray-700 dark:text-gray-300"
            style={{ fontSize: "16px", lineHeight: 1.6 }}
          >
            이 기사의 핵심 키워드를 기반으로 관련 산업 트렌드를 분석합니다.
            스마트팩토리 도입률 변화 추이, 경쟁사 동향, 정부 정책 방향성을
            종합적으로 살펴봅니다. 데이터 기반의 인사이트로 의사결정을
            지원합니다.
          </p>
          <div className="mt-3 flex gap-2">
            <span className="rounded bg-gray-100 dark:bg-gray-800 px-2 py-1 text-xs">
              경쟁사 분석
            </span>
            <span className="rounded bg-gray-100 dark:bg-gray-800 px-2 py-1 text-xs">
              트렌드 예측
            </span>
            <span className="rounded bg-gray-100 dark:bg-gray-800 px-2 py-1 text-xs">
              정책 임팩트
            </span>
          </div>
        </div>

        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-white/40 to-white/90 dark:from-gray-900/40 dark:to-gray-900/90">
          <svg
            className="h-8 w-8 text-gray-500 dark:text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
          <p className="mt-2 font-semibold text-gray-700 dark:text-gray-300 text-lg">
            AI 심층 분석
          </p>
          <button
            onClick={() => {
              if (user) {
                handleSubmit();
              } else {
                setIsOpen(true);
              }
            }}
            className="mt-3 rounded-lg bg-[#0066FF] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0052cc] transition-colors duration-150"
          >
            Pro 요금제로 잠금해제
          </button>
        </div>
      </div>

      {isOpen && !user && !result && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="mx-4 w-full max-w-sm rounded-xl bg-white dark:bg-gray-900 p-6 border border-gray-200 dark:border-gray-800 shadow-xl">
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-lg">
              Pro 출시 알림 받기
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              이메일을 남겨주시면 Pro 기능 출시 시 가장 먼저 알려드립니다.
            </p>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="이메일 주소"
              className="mt-4 w-full rounded-lg px-3 py-2.5 text-sm text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0066FF] border border-gray-200 dark:border-gray-700"
            />
            <div className="mt-4 flex gap-2">
              <button
                onClick={handleSubmit}
                disabled={isSubmitting || !email}
                className="flex-1 rounded-lg bg-[#0066FF] py-2.5 text-sm font-medium text-white hover:bg-[#0052cc] disabled:opacity-50 transition-colors duration-150"
              >
                {isSubmitting ? "등록 중..." : "알림 신청"}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="rounded-lg bg-gray-100 dark:bg-gray-800 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-150"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      {result && (
        <div
          className="mt-3 rounded-lg p-3 text-center text-sm"
          style={{
            backgroundColor: result.success ? "#F0FDF4" : "#FEF2F2",
            color: result.success ? "#166534" : "#991B1B",
          }}
        >
          {result.message}
        </div>
      )}
    </section>
  );
}

export default function AiAnalysis({ articleId, aiSummary }: AiAnalysisProps) {
  const { user } = useAuth();
  const [canView, setCanView] = useState(false);
  const [remaining, setRemaining] = useState(15);
  const [showProGate, setShowProGate] = useState(false);

  useEffect(() => {
    if (!aiSummary || !user) {
      setCanView(false);
      setShowProGate(!!aiSummary && !user);
      return;
    }

    const viewedKey = `ai_analysis_viewed_${user.id}`;
    const viewed: string[] = JSON.parse(
      localStorage.getItem(viewedKey) || "[]"
    );

    if (viewed.includes(articleId) || viewed.length < 15) {
      if (!viewed.includes(articleId)) {
        viewed.push(articleId);
        localStorage.setItem(viewedKey, JSON.stringify(viewed));
      }
      setCanView(true);
      setRemaining(Math.max(0, 15 - viewed.length));
    } else {
      setShowProGate(true);
    }
  }, [articleId, aiSummary, user]);

  // No AI summary available
  if (!aiSummary) {
    return (
      <section className="mt-6">
        <div className="rounded-xl bg-gray-50 dark:bg-gray-900 p-6 text-center border border-gray-200 dark:border-gray-800">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            AI 요약 준비 중입니다...
          </p>
        </div>
      </section>
    );
  }

  // Can view the summary
  if (canView) {
    return (
      <section className="mt-6">
        <div className="rounded-xl bg-white dark:bg-gray-900 p-6 border border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-2 mb-4">
            <svg
              className="h-5 w-5 text-[#0066FF]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5"
              />
            </svg>
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">
              AI 심층 분석
            </h3>
          </div>
          <p
            className="text-gray-700 dark:text-gray-300 whitespace-pre-line leading-relaxed"
            style={{ fontSize: "15px" }}
          >
            {aiSummary}
          </p>
          {remaining > 0 && remaining < 15 && (
            <p className="mt-4 text-xs text-gray-400 dark:text-gray-500">
              무료 AI 분석 잔여: {remaining}건
            </p>
          )}
        </div>
      </section>
    );
  }

  // Pro gate for non-logged-in users or users who exceeded 15 views
  if (showProGate) {
    return <ProGateSection />;
  }

  // Default fallback while loading auth state
  return null;
}
