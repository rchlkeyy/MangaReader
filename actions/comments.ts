"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const postSchema = z.object({
  content: z.string().min(1).max(2000),
  chapterId: z.string().uuid().optional(),
  mangaId: z.string().uuid().optional(),
  parentId: z.string().uuid().optional(),
});

function extractMentions(content: string): string[] {
  const matches = content.match(/@([a-zA-Z0-9_]+)/g) ?? [];
  return [...new Set(matches.map((m) => m.slice(1)))];
}

export async function postComment(input: {
  content: string;
  chapterId?: string;
  mangaId?: string;
  parentId?: string;
}) {
  const parsed = postSchema.parse(input);
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Kamu harus login untuk berkomentar");

  const usernames = extractMentions(parsed.content);
  let mentionedIds: string[] = [];
  if (usernames.length) {
    const { data: mentioned } = await supabase
      .from("profiles")
      .select("id")
      .in("username", usernames);
    mentionedIds = mentioned?.map((p) => p.id) ?? [];
  }

  const { data, error } = await supabase
    .from("comments")
    .insert({
      content: parsed.content,
      chapter_id: parsed.chapterId ?? null,
      manga_id: parsed.mangaId ?? null,
      parent_id: parsed.parentId ?? null,
      user_id: user.id,
      mentioned_user_ids: mentionedIds,
    })
    .select("*, author:profiles!comments_user_id_fkey(*)")
    .single();

  if (error) throw new Error(error.message);

  // notify mentioned users
  if (mentionedIds.length) {
    await supabase.from("notifications").insert(
      mentionedIds
        .filter((id) => id !== user.id)
        .map((id) => ({
          user_id: id,
          type: "mention" as const,
          title: "Kamu disebut dalam komentar",
          body: parsed.content.slice(0, 100),
          link: parsed.chapterId ? `/chapter/${parsed.chapterId}` : "/",
        }))
    );
  }

  // notify parent comment author on reply
  if (parsed.parentId) {
    const { data: parent } = await supabase
      .from("comments")
      .select("user_id")
      .eq("id", parsed.parentId)
      .single();

    if (parent && parent.user_id !== user.id) {
      await supabase.from("notifications").insert({
        user_id: parent.user_id,
        type: "reply",
        title: "Ada balasan untuk komentarmu",
        body: parsed.content.slice(0, 100),
        link: parsed.chapterId ? `/chapter/${parsed.chapterId}` : "/",
      });
    }
  }

  revalidatePath("/chapter/[number]", "page");
  return data;
}

export async function editComment(commentId: string, content: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("comments")
    .update({ content, is_edited: true })
    .eq("id", commentId)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/chapter/[number]", "page");
}

export async function deleteComment(commentId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("comments")
    .delete()
    .eq("id", commentId)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/chapter/[number]", "page");
}

export async function toggleLikeComment(commentId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Kamu harus login untuk menyukai komentar");

  const { data: existing } = await supabase
    .from("comment_likes")
    .select("id")
    .eq("comment_id", commentId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    await supabase.from("comment_likes").delete().eq("id", existing.id);
    return { liked: false };
  } else {
    await supabase.from("comment_likes").insert({ comment_id: commentId, user_id: user.id });
    return { liked: true };
  }
}

export async function reportComment(commentId: string, reason: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Kamu harus login untuk melapor komentar");

  const { error } = await supabase.from("reports").insert({
    comment_id: commentId,
    reported_by: user.id,
    reason,
  });
  if (error) throw new Error(error.message);
}

export async function uploadCommentImage(file: File) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Kamu harus login untuk upload gambar");

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "webp";
  if (!["webp", "png", "jpg", "jpeg", "gif"].includes(ext)) {
    throw new Error("Format gambar tidak didukung");
  }

  const path = `${user.id}/${Date.now()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: upErr } = await supabase.storage.from("comment-images").upload(path, buffer, {
    contentType: file.type,
  });
  if (upErr) throw new Error(upErr.message);

  const { data: pub } = supabase.storage.from("comment-images").getPublicUrl(path);
  return pub.publicUrl;
}

export async function getAllChapterComments(page = 1) {
  const supabase = await createClient();
  const pageSize = 20;

  const { data, count, error } = await supabase
    .from("comments")
    .select("*, author:profiles!comments_user_id_fkey(*), chapter:chapters(chapter_number)", { count: "exact" })
    .not("chapter_id", "is", null)
    .eq("is_deleted", false)
    .order("created_at", { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (error) throw new Error(error.message);
  return { comments: data ?? [], total: count ?? 0, pageSize };
}

export async function getUserComments(profileId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_user_comments", {
    profile_id: profileId,
    page_limit: 30,
  });
  if (error) throw new Error(error.message);
  return data ?? [];
}
export async function getComments(params: {
  chapterId?: string;
  mangaId?: string;
  page?: number;
  sort?: "newest" | "oldest" | "popular";
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const pageSize = 20;
  const page = params.page ?? 1;
  const sort = params.sort ?? "newest";

  let query = supabase
    .from("comments")
    .select("*, author:profiles!comments_user_id_fkey(*)", { count: "exact" })
    .is("parent_id", null)
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (sort === "popular") query = query.order("like_count", { ascending: false });
  else if (sort === "oldest") query = query.order("created_at", { ascending: true });
  else query = query.order("created_at", { ascending: false });

  if (params.chapterId) query = query.eq("chapter_id", params.chapterId);
  if (params.mangaId) query = query.eq("manga_id", params.mangaId);

  const { data: topLevel, count, error } = await query;
  if (error) throw new Error(error.message);

  const ids = topLevel?.map((c) => c.id) ?? [];
  const { data: replies } = ids.length
    ? await supabase
        .from("comments")
        .select("*, author:profiles!comments_user_id_fkey(*)")
        .in("parent_id", ids)
        .order("created_at", { ascending: true })
    : { data: [] };

  let likedCommentIds = new Set<string>();
  if (user) {
    const allIds = [...ids, ...(replies?.map((r) => r.id) ?? [])];
    const { data: likes } = await supabase
      .from("comment_likes")
      .select("comment_id")
      .eq("user_id", user.id)
      .in("comment_id", allIds);
    likedCommentIds = new Set(likes?.map((l) => l.comment_id));
  }

  const withReplies = topLevel?.map((c) => ({
    ...c,
    liked_by_me: likedCommentIds.has(c.id),
    replies: (replies ?? [])
      .filter((r) => r.parent_id === c.id)
      .map((r) => ({ ...r, liked_by_me: likedCommentIds.has(r.id) })),
  }));

  return { comments: withReplies ?? [], total: count ?? 0, pageSize };
}
