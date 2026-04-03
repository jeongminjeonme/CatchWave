"use client";

import LikeButton from "@/components/LikeButton";
import ShareButton from "@/components/ShareButton";
import ScrapButton from "@/components/ScrapButton";

interface SocialBarProps {
  articleId: string;
  articleTitle: string;
  articleUrl: string;
}

export default function SocialBar({
  articleId,
  articleTitle,
  articleUrl,
}: SocialBarProps) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <LikeButton articleId={articleId} />
      <ShareButton
        articleId={articleId}
        articleTitle={articleTitle}
        articleUrl={articleUrl}
      />
      <ScrapButton articleId={articleId} />
    </div>
  );
}
