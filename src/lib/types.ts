export interface Article {
  id: string;
  title: string;
  url: string;
  source: string;
  ai_summary: string;
  tags: string[];
  thumbnail_url: string | null;
  published_at: string;
  created_at: string;
}

export interface Profile {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  focus_keywords: string[];
  subscription_tier: "free" | "pro";
  created_at: string;
}

export interface Comment {
  id: string;
  article_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  profiles?: Pick<Profile, "name" | "avatar_url">;
}

export interface Scrap {
  id: string;
  article_id: string;
  user_id: string;
  memo: string;
  created_at: string;
  articles?: Article;
}

export interface ActivityLog {
  id: string;
  user_id: string | null;
  action_type: "view" | "comment" | "scrap";
  article_id: string;
  keyword: string | null;
  created_at: string;
}

export interface EmailLead {
  id: string;
  email: string;
  source_button: string;
  user_id: string | null;
  created_at: string;
}

export interface HotKeyword {
  keyword: string;
  count: number;
  unique_users: number;
}

export interface TrendingArticle extends Article {
  view_count: number;
  comment_count: number;
  scrap_count: number;
  like_count: number;
  share_count: number;
  score: number;
}

export interface Like {
  id: string;
  article_id: string;
  user_id: string;
  created_at: string;
}

export interface Share {
  id: string;
  article_id: string;
  user_id: string | null;
  share_type: "kakao" | "facebook" | "twitter" | "url_copy";
  created_at: string;
}
