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
      scroll_position: Math.min(1, Math.max(0, Number(scrollPosition) || 0)),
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

/**
 * Dipanggil saat pengunjung yang punya bookmark/riwayat di browser akhirnya login:
 * datanya dipindahkan ke akun. Aman dipanggil berulang (duplikat diabaikan).
 */
export async function importLocalLibrary(input: {
  bookmarks: { chapterId: string; createdAt: number }[];
  history: { mangaId: string; chapterId: string; progress: number; lastReadAt: number }[];
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false as const };

  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const toIso = (ms: unknown) => {
    const t = typeof ms === "number" && Number.isFinite(ms) ? Math.min(ms, Date.now()) : Date.now();
    return new Date(t).toISOString();
  };

  const bookmarks = (Array.isArray(input?.bookmarks) ? input.bookmarks : [])
    .filter((b) => typeof b?.chapterId === "string" && UUID.test(b.chapterId))
    .slice(0, 200);
  const history = (Array.isArray(input?.history) ? input.history : [])
    .filter((h) => typeof h?.mangaId === "string" && UUID.test(h.mangaId) && typeof h?.chapterId === "string" && UUID.test(h.chapterId))
    .slice(0, 30);

  // bookmark: hanya chapter yang masih ada, duplikat dilewati
  if (bookmarks.length) {
    const ids = [...new Set(bookmarks.map((b) => b.chapterId))];
    const { data: valid } = await supabase.from("chapters").select("id").in("id", ids);
    const validIds = new Set((valid ?? []).map((c: { id: string }) => c.id));
    const rows = bookmarks
      .filter((b) => validIds.has(b.chapterId))
      .map((b) => ({ user_id: user.id, chapter_id: b.chapterId, created_at: toIso(b.createdAt) }));
    if (rows.length) {
      await supabase.from("bookmarks").upsert(rows, { onConflict: "user_id,chapter_id", ignoreDuplicates: true });
    }
  }

  // riwayat: hanya menimpa kalau data di browser lebih baru daripada yang sudah ada di akun
  for (const h of history) {
    const { data: existing } = await supabase
      .from("history")
      .select("last_read_at")
      .eq("user_id", user.id)
      .eq("manga_id", h.mangaId)
      .maybeSingle();
    const localTime = typeof h.lastReadAt === "number" ? h.lastReadAt : 0;
    if (existing && new Date(existing.last_read_at).getTime() >= localTime) continue;
    await supabase.from("history").upsert(
      {
        user_id: user.id,
        manga_id: h.mangaId,
        chapter_id: h.chapterId,
        scroll_position: Math.min(1, Math.max(0, Number(h.progress) || 0)),
        last_read_at: toIso(localTime),
      },
      { onConflict: "user_id,manga_id" }
    );
  }

  revalidatePath("/bookmarks");
  revalidatePath("/history");
  return { ok: true as const };
}
