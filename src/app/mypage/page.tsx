import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile, Scrap } from "@/lib/types";
import KeywordEditor from "@/components/KeywordEditor";
import ScrapList from "@/components/ScrapList";

export default async function MyPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login?redirectTo=/mypage");
  }

  const [{ data: profile }, { data: scraps }] = await Promise.all([
    supabase.from("profiles").select().eq("id", user.id).single(),
    supabase
      .from("scraps")
      .select("*, articles(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const typedProfile = profile as Profile;
  const typedScraps = (scraps ?? []) as Scrap[];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1
        className="font-bold text-gray-900 dark:text-gray-100"
        style={{ fontSize: "36px", lineHeight: 1.1, letterSpacing: "-1.8px" }}
      >
        마이페이지
      </h1>
      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
        {typedProfile?.name ?? user.email} 님의 설정과 스크랩
      </p>

      <section className="mt-8">
        <h2
          className="font-semibold text-gray-900 dark:text-gray-100"
          style={{ fontSize: "24px", lineHeight: 1.25, letterSpacing: "-0.96px" }}
        >
          관심 키워드
        </h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          관심 키워드를 설정하면 맞춤 뉴스를 받을 수 있습니다.
        </p>
        <KeywordEditor
          userId={user.id}
          initialKeywords={typedProfile?.focus_keywords ?? []}
        />
      </section>

      <section className="mt-10">
        <h2
          className="font-semibold text-gray-900 dark:text-gray-100"
          style={{ fontSize: "24px", lineHeight: 1.25, letterSpacing: "-0.96px" }}
        >
          스크랩
        </h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          저장한 기사 {typedScraps.length}건
        </p>
        <ScrapList initialScraps={typedScraps} userId={user.id} />
      </section>
    </div>
  );
}
