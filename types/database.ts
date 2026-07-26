export type MangaStatus = "ongoing" | "completed" | "hiatus" | "dropped";
export type UserRole = "user" | "admin";
export type NotificationType = "reply" | "mention" | "like" | "new_chapter" | "system";
export type ReportStatus = "pending" | "reviewed" | "dismissed";

export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  bio: string | null;
  created_at: string;
  updated_at: string;
}

export interface Manga {
  id: string;
  title: string;
  seo_title: string | null;
  alternative_title: string | null;
  author: string | null;
  artist: string | null;
  status: MangaStatus;
  genres: string[];
  description: string | null;
  cover_image_url: string | null;
  banner_image_url: string | null;
  banner_mobile_url: string | null;
  loading_icon_url: string | null;
  favicon_url: string | null;
  release_date: string | null;
  average_rating: number;
  total_ratings: number;
  total_chapters: number;
  total_views: number;
  created_at: string;
  updated_at: string;
}

export interface MangaLink {
  id: string;
  manga_id: string;
  label: string;
  url: string;
  icon: string;
  sort_order: number;
  created_at: string;
}

export interface Artwork {
  id: string;
  manga_id: string;
  title: string | null;
  description: string | null;
  image_url: string;
  sort_order: number;
  created_at: string;
}

export interface Chapter {
  id: string;
  manga_id: string;
  chapter_number: number;
  title: string | null;
  is_published: boolean;
  views: number;
  like_count: number;
  created_by: string | null;
  released_at: string;
  created_at: string;
  updated_at: string;
}

export interface Page {
  id: string;
  chapter_id: string;
  page_number: number;
  image_url: string;
  width: number | null;
  height: number | null;
  created_at: string;
}

export interface Rating {
  id: string;
  manga_id: string;
  user_id: string;
  score: number;
  created_at: string;
  updated_at: string;
}

export interface Comment {
  id: string;
  chapter_id: string | null;
  manga_id: string | null;
  user_id: string;
  parent_id: string | null;
  content: string;
  mentioned_user_ids: string[];
  like_count: number;
  is_edited: boolean;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  author?: Profile;
  replies?: Comment[];
  liked_by_me?: boolean;
}

export interface Bookmark {
  id: string;
  user_id: string;
  chapter_id: string;
  created_at: string;
}

export interface HistoryEntry {
  id: string;
  user_id: string;
  manga_id: string;
  chapter_id: string;
  scroll_position: number;
  last_read_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string | null;
  link: string | null;
  is_read: boolean;
  created_at: string;
}

// Minimal Supabase Database generic (hand-written, mirrors schema.sql)
export interface Database {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Partial<Profile>; Update: Partial<Profile> };
      manga: { Row: Manga; Insert: Partial<Manga>; Update: Partial<Manga> };
      chapters: { Row: Chapter; Insert: Partial<Chapter>; Update: Partial<Chapter> };
      pages: { Row: Page; Insert: Partial<Page>; Update: Partial<Page> };
      ratings: { Row: Rating; Insert: Partial<Rating>; Update: Partial<Rating> };
      comments: { Row: Comment; Insert: Partial<Comment>; Update: Partial<Comment> };
      bookmarks: { Row: Bookmark; Insert: Partial<Bookmark>; Update: Partial<Bookmark> };
      history: { Row: HistoryEntry; Insert: Partial<HistoryEntry>; Update: Partial<HistoryEntry> };
      notifications: { Row: Notification; Insert: Partial<Notification>; Update: Partial<Notification> };
    };
  };
}
