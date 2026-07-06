"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import crypto from "crypto";

export async function toggleBookmark(chapterId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Kamu harus login untuk bookmark");

  const { data: existing } = await supabase
    .from("bookmarks")
    .select("id")
    .eq("chapter_id", chapterId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    await supabase.from("bookmarks").delete().eq("id", existing.id);
    revalidatePath("/bookmarks");
    return { bookmarked: false };
  } else {
    await supabase.from("bookmarks").insert({ chapter_id: chapterId, user_id: user.id });
    revalidatePath("/bookmarks");
    return { bookmarked: true };
  }
}

export async function isBookmarked(chapterId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const { data } = await supabase
    .from("bookmarks")
    .select("id")
    .eq("chapter_id", chapterId)
    .eq("user_id", user.id)
    .maybeSingle();

  return !!data;
}

export async function saveReadingProgress(mangaId: string, chapterId: string, scrollPosition: number) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return; // guests just don't get persisted progress

  await supabase.from("history").upsert(
    {
      user_id: user.id,
      manga_id: mangaId,
      chapter_id: chapterId,
      scroll_position: scrollPosition,
      last_read_at: new Date().toISOString(),
    },
    { onConflict: "user_id,manga_id" }
  );
}

export async function getContinueReading(mangaId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("history")
    .select("*, chapter:chapters(*)")
    .eq("user_id", user.id)
    .eq("manga_id", mangaId)
    .maybeSingle();

  return data;
}

export async function getUserHistory() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from("history")
    .select("*, chapter:chapters(*), manga:manga(*)")
    .eq("user_id", user.id)
    .order("last_read_at", { ascending: false });

  return data ?? [];
}

export async function recordChapterView(chapterId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const headersList = await headers();
  const ip = headersList.get("x-forwarded-for") ?? "unknown";
  const ipHash = crypto.createHash("sha256").update(ip).digest("hex");

  await supabase.rpc("record_view", {
    p_chapter_id: chapterId,
    p_user_id: user?.id ?? null,
    p_ip_hash: ipHash,
  });
}
