import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 300;

const FEATURES = [
  {
    icon: (
      <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
      </svg>
    ),
    title: "AI 요약 브리핑",
    desc: "매일 새벽 자동으로 수집된 산업 뉴스를 AI가 핵심 3줄로 요약합니다. 출근 전 5분이면 업계 동향 파악 끝.",
  },
  {
    icon: (
      <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
      </svg>
    ),
    title: "트렌드 대시보드",
    desc: "업계 핫 키워드와 관심도 랭킹을 실시간으로 확인. 어떤 기술이 뜨고 있는지 한눈에 파악하세요.",
  },
  {
    icon: (
      <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
      </svg>
    ),
    title: "커뮤니티 집단지성",
    desc: "동종업계 전문가들과 뉴스에 대한 인사이트를 공유하고, 스크랩으로 나만의 아카이브를 만드세요.",
  },
];

const SCHEDULE = [
  { time: "03:00", label: "뉴스 수집", detail: "RSS + 네이버 뉴스 API" },
  { time: "03:05", label: "AI 요약 생성", detail: "Gemini Flash" },
  { time: "03:30", label: "브리핑 업데이트", detail: "최신 기사 게시 완료" },
];

const TESTIMONIALS = [
  {
    name: "박민수",
    role: "DX추진팀장 · 자동차부품사",
    quote: "매일 출근 전 5분이면 업계 동향을 파악할 수 있어요. AI 요약 덕분에 긴 기사를 읽을 필요가 없어졌습니다.",
  },
  {
    name: "이정현",
    role: "스마트팩토리 컨설턴트",
    quote: "고객사 미팅 전에 관련 뉴스를 빠르게 체크합니다. 키워드 필터 덕분에 분야별로 쏙쏙 골라볼 수 있어요.",
  },
  {
    name: "김태윤",
    role: "로봇공학 엔지니어",
    quote: "비전AI, AMR 관련 기사를 한곳에서 모아볼 수 있어서 기술 트렌드를 놓치지 않게 되었습니다.",
  },
];

export default async function LandingPage() {
  const supabase = await createClient();
  const { count: articleCount } = await supabase
    .from("articles")
    .select("*", { count: "exact", head: true });
  const { data: { user } } = await supabase.auth.getUser();

  const totalArticles = articleCount ?? 0;

  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0066FF]/5 via-transparent to-[#0066FF]/5 dark:from-[#0066FF]/10 dark:to-[#0066FF]/10" />
        <div className="relative mx-auto max-w-5xl px-4 py-20 sm:py-28">
          <div className="max-w-2xl">
            <h1
              className="font-bold text-gray-900 dark:text-gray-100"
              style={{ fontSize: "clamp(32px, 5vw, 52px)", lineHeight: 1.1, letterSpacing: "-2px" }}
            >
              매일 새벽 3시,
              <br />
              <span className="text-[#0066FF]">AI가 당신의 뉴스를</span>
              <br />
              읽고 정리합니다
            </h1>
            <p className="mt-6 text-lg text-gray-600 dark:text-gray-400" style={{ lineHeight: 1.7 }}>
              스마트팩토리·AX/DX 분야의 뉴스를 자동 수집하고,
              AI가 핵심만 요약합니다. 출근 전 5분이면 업계 동향 파악 끝.
            </p>

            {totalArticles > 0 && (
              <div className="mt-8 flex gap-6">
                <div>
                  <div className="text-3xl font-bold text-[#0066FF]">{totalArticles.toLocaleString()}</div>
                  <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">수집된 기사</div>
                </div>
                <div className="h-12 w-px bg-gray-200 dark:bg-gray-800" />
                <div>
                  <div className="text-3xl font-bold text-[#0066FF]">9+</div>
                  <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">뉴스 소스</div>
                </div>
                <div className="h-12 w-px bg-gray-200 dark:bg-gray-800" />
                <div>
                  <div className="text-3xl font-bold text-[#0066FF]">24h</div>
                  <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">자동 업데이트</div>
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/briefing"
                className="rounded-xl bg-[#0066FF] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0052cc] transition-colors duration-150 shadow-lg shadow-[#0066FF]/25"
              >
                브리핑 보러가기
              </Link>
              <Link
                href="/dashboard"
                className="rounded-xl bg-white dark:bg-gray-900 px-6 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-150 border border-gray-200 dark:border-gray-700"
              >
                대시보드
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-5xl px-4 py-16">
        <h2
          className="text-center font-bold text-gray-900 dark:text-gray-100"
          style={{ fontSize: "28px", letterSpacing: "-1px" }}
        >
          핵심 기능
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-xl bg-white dark:bg-gray-900 p-6 border border-gray-200 dark:border-gray-800 hover:shadow-md transition-shadow"
            >
              <div className="text-[#0066FF]">{f.icon}</div>
              <h3 className="mt-4 font-semibold text-gray-900 dark:text-gray-100 text-lg">
                {f.title}
              </h3>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Schedule */}
      <section className="bg-white dark:bg-gray-900 border-y border-gray-200 dark:border-gray-800">
        <div className="mx-auto max-w-5xl px-4 py-16">
          <h2
            className="text-center font-bold text-gray-900 dark:text-gray-100"
            style={{ fontSize: "28px", letterSpacing: "-1px" }}
          >
            매일 업데이트 스케줄
          </h2>
          <p className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
            KST 기준 · GitHub Actions 자동 실행
          </p>
          <div className="mt-10 mx-auto max-w-md space-y-6">
            {SCHEDULE.map((s, i) => (
              <div key={s.time} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0066FF] text-white text-sm font-bold">
                    {i + 1}
                  </div>
                  {i < SCHEDULE.length - 1 && (
                    <div className="mt-1 h-full w-px bg-gray-200 dark:bg-gray-700" />
                  )}
                </div>
                <div className="pb-6">
                  <div className="text-xs font-medium text-[#0066FF]">{s.time}</div>
                  <div className="font-semibold text-gray-900 dark:text-gray-100">{s.label}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">{s.detail}</div>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-sm font-medium text-gray-600 dark:text-gray-400">
            &ldquo;출근 전 5분이면 업계 동향 파악 끝&rdquo;
          </p>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-5xl px-4 py-16">
        <h2
          className="text-center font-bold text-gray-900 dark:text-gray-100"
          style={{ fontSize: "28px", letterSpacing: "-1px" }}
        >
          사용자 후기
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="rounded-xl bg-white dark:bg-gray-900 p-6 border border-gray-200 dark:border-gray-800"
            >
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="mt-4 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 text-sm font-bold text-gray-500 dark:text-gray-400">
                  {t.name[0]}
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {t.name}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {t.role}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#0066FF]">
        <div className="mx-auto max-w-5xl px-4 py-16 text-center">
          {user ? (
            <>
              <h2 className="text-2xl font-bold text-white sm:text-3xl">
                오늘의 브리핑이 준비되었습니다
              </h2>
              <p className="mt-3 text-white/80">
                {user.email}
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                  href="/briefing"
                  className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#0066FF] hover:bg-gray-50 transition-colors duration-150"
                >
                  브리핑 보러가기
                </Link>
                <Link
                  href="/dashboard"
                  className="rounded-xl bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors duration-150 border border-white/20"
                >
                  대시보드
                </Link>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-white sm:text-3xl">
                지금 바로 시작하세요
              </h2>
              <p className="mt-3 text-white/80">
                완전 무료 · 회원가입 없이 둘러보기 가능
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                  href="/auth/login"
                  className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#0066FF] hover:bg-gray-50 transition-colors duration-150"
                >
                  Google로 시작하기
                </Link>
                <Link
                  href="/briefing"
                  className="rounded-xl bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors duration-150 border border-white/20"
                >
                  먼저 둘러보기
                </Link>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
