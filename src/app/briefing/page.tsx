import { createClient } from "@/lib/supabase/server";
import type { Article } from "@/lib/types";
import BriefingClient from "./BriefingClient";

export const revalidate = 300;

export default async function BriefingPage() {
  const supabase = await createClient();

  const { data: articles } = await supabase
    .from("articles")
    .select()
    .order("published_at", { ascending: false })
    .limit(100);

  const displayArticles: Article[] =
    articles && articles.length > 0 ? (articles as Article[]) : [];

  return <BriefingClient articles={displayArticles} />;
}
