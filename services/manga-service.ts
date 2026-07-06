import { createClient } from "@/lib/supabase/server";

export async function getMangaWithStats() {
  const supabase = await createClient();
  const { data: manga, error } = await supabase.from("manga").select("*").single();
  if (error) throw new Error(error.message);

  const { count: bookmarkCount } = await supabase
    .from("bookmarks")
    .select("*", { count: "exact", head: true })
    .eq("manga_id", manga.id);

  return { ...manga, bookmark_count: bookmarkCount ?? 0 };
}

export async function getLatestChapters(limit = 6) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("chapters")
    .select("*")
    .eq("is_published", true)
    .order("released_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return data;
}

export async function getAllChapters(params: { search?: string; sort?: "asc" | "desc" }) {
  const supabase = await createClient();
  let query = supabase.from("chapters").select("*").eq("is_published", true);

  if (params.search) {
    query = query.or(`title.ilike.%${params.search}%,chapter_number.eq.${params.search}`);
  }

  query = query.order("chapter_number", { ascending: params.sort === "asc" });

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
}

export async function getChapterWithPages(chapterNumber: number) {
  const supabase = await createClient();

  const { data: chapter, error } = await supabase
    .from("chapters")
    .select("*, pages(*)")
    .eq("chapter_number", chapterNumber)
    .eq("is_published", true)
    .single();

  if (error) throw new Error(error.message);

  const { data: next } = await supabase
    .from("chapters")
    .select("chapter_number")
    .eq("is_published", true)
    .gt("chapter_number", chapterNumber)
    .order("chapter_number", { ascending: true })
    .limit(1)
    .maybeSingle();

  const { data: prev } = await supabase
    .from("chapters")
    .select("chapter_number")
    .eq("is_published", true)
    .lt("chapter_number", chapterNumber)
    .order("chapter_number", { ascending: false })
    .limit(1)
    .maybeSingle();

  return {
    ...chapter,
    pages: chapter.pages.sort((a: any, b: any) => a.page_number - b.page_number),
    nextChapterNumber: next?.chapter_number ?? null,
    prevChapterNumber: prev?.chapter_number ?? null,
  };
}
