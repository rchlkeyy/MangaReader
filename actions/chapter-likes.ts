"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function toggleChapterLike(chapterId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Kamu harus login untuk menyukai chapter ini");

  const { data: existing, error: checkErr } = await supabase
    .from("chapter_likes")
    .select("id")
    .eq("chapter_id", chapterId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (checkErr) throw new Error(checkErr.message);

  if (existing) {
    const { error } = await supabase.from("chapter_likes").delete().eq("id", existing.id);
    if (error) throw new Error(error.message);
    revalidatePath("/chapter/[number]", "page");
    return { liked: false };
  } else {
    const { error } = await supabase
      .from("chapter_likes")
      .insert({ chapter_id: chapterId, user_id: user.id });
    if (error) throw new Error(error.message);
    revalidatePath("/chapter/[number]", "page");
    return { liked: true };
  }
}

export async function getChapterLikeState(chapterId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { count } = await supabase
    .from("chapter_likes")
    .select("*", { count: "exact", head: true })
    .eq("chapter_id", chapterId);

  let likedByMe = false;
  if (user) {
    const { data } = await supabase
      .from("chapter_likes")
      .select("id")
      .eq("chapter_id", chapterId)
      .eq("user_id", user.id)
      .maybeSingle();
    likedByMe = !!data;
  }

  return { count: count ?? 0, likedByMe, isLoggedIn: !!user };
}
