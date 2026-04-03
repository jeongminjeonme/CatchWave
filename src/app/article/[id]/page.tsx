import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Article } from "@/lib/types";
import ArticleDetail from "@/components/ArticleDetail";
import AiAnalysis from "@/components/AiAnalysis";
import SocialBar from "@/components/SocialBar";
import CommentSection from "@/components/CommentSection";
import ViewLogger from "@/components/ViewLogger";

interface ArticlePageProps {
  params: Promise<{ id: string }>;
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: article } = await supabase
    .from("articles")
    .select()
    .eq("id", id)
    .single();

  if (!article) {
    notFound();
  }

  const typedArticle = article as Article;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/briefing"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-gray-700 dark:hover:text-gray-300 transition-colors mb-6"
      >
        <svg
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
        목록으로
      </Link>

      <ViewLogger articleId={typedArticle.id} tags={typedArticle.tags} />
      <ArticleDetail article={typedArticle} />
      <SocialBar
        articleId={typedArticle.id}
        articleTitle={typedArticle.title}
        articleUrl={typedArticle.url}
      />
      <AiAnalysis articleId={typedArticle.id} aiSummary={typedArticle.ai_summary} />
      <CommentSection articleId={typedArticle.id} />
    </div>
  );
}
