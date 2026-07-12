"use server";

import { createClient, createAdminClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") throw new Error("Forbidden: admin only");
  return { supabase, userId: user.id };
}

const createChapterSchema = z.object({
  mangaId: z.string().uuid(),
  chapterNumber: z.coerce.number().positive(),
  title: z.string().max(200).optional(),
});

export async function createChapter(formData: FormData) {
  const { supabase, userId } = await requireAdmin();

  const parsed = createChapterSchema.parse({
    mangaId: formData.get("mangaId"),
    chapterNumber: formData.get("chapterNumber"),
    title: formData.get("title") || undefined,
  });

  // bersihin sisa chapter draft/gagal dengan nomor yang sama sebelum bikin baru,
  // biar retry upload gak pernah bentrok unique constraint lagi
  await supabase
    .from("chapters")
    .delete()
    .eq("manga_id", parsed.mangaId)
    .eq("chapter_number", parsed.chapterNumber)
    .eq("is_published", false);

  const { data, error } = await supabase
    .from("chapters")
    .insert({
      manga_id: parsed.mangaId,
      chapter_number: parsed.chapterNumber,
      title: parsed.title ?? null,
      is_published: false,
      created_by: userId,
    })
    .select()
    .single();

  if (error) {
    if (error.message.includes("duplicate")) {
      throw new Error(
        `Chapter ${parsed.chapterNumber} sudah ada dan sudah dipublikasikan. Hapus dulu chapter lama itu di Kelola Chapter kalau mau upload ulang.`
      );
    }
    throw new Error(error.message);
  }

  revalidatePath("/admin/chapters");
  return data;
}

export async function savePageRecords(
  chapterId: string,
  pages: { page_number: number; image_url: string }[]
) {
  const { supabase } = await requireAdmin();

  // wipe dulu record lama punya chapter ini, insert yang baru (replace penuh)
  await supabase.from("pages").delete().eq("chapter_id", chapterId);

  const { error } = await supabase.from("pages").insert(
    pages.map((p) => ({
      chapter_id: chapterId,
      page_number: p.page_number,
      image_url: p.image_url,
    }))
  );
  if (error) throw new Error(error.message);

  revalidatePath("/admin/chapters");
  revalidatePath("/chapter/[number]", "page");
}

export async function appendPageRecords(
  chapterId: string,
  pages: { page_number: number; image_url: string }[]
) {
  const { supabase } = await requireAdmin();

  const { error } = await supabase.from("pages").insert(
    pages.map((p) => ({
      chapter_id: chapterId,
      page_number: p.page_number,
      image_url: p.image_url,
    }))
  );
  if (error) throw new Error(error.message);

  revalidatePath("/admin/chapters");
  revalidatePath("/chapter/[number]", "page");
}

export async function saveSinglePageImage(pageId: string, imageUrl: string) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("pages").update({ image_url: imageUrl }).eq("id", pageId);
  if (error) throw new Error(error.message);

  revalidatePath("/admin/chapters");
  revalidatePath("/chapter/[number]", "page");
}

export async function uploadChapterPages(chapterId: string, files: File[]) {
  const { supabase } = await requireAdmin();
  const admin = createAdminClient();

  // fetch chapter to know manga_id (used for storage path organization)
  const { data: chapter, error: chErr } = await supabase
    .from("chapters")
    .select("id, manga_id, chapter_number")
    .eq("id", chapterId)
    .single();
  if (chErr || !chapter) throw new Error("Chapter not found");

  const uploaded: { page_number: number; image_url: string }[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (!file) continue;
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "webp";
    if (!["webp", "png", "jpg", "jpeg"].includes(ext)) {
      throw new Error(`Format tidak didukung: ${file.name}`);
    }

    const path = `${chapter.manga_id}/${chapter.chapter_number}/${String(i + 1).padStart(3, "0")}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: upErr } = await admin.storage
      .from("chapters")
      .upload(path, buffer, {
        contentType: file.type,
        upsert: true,
      });
    if (upErr) throw new Error(`Upload gagal untuk ${file.name}: ${upErr.message}`);

    const { data: pub } = admin.storage.from("chapters").getPublicUrl(path);
    uploaded.push({ page_number: i + 1, image_url: pub.publicUrl });
  }

  // wipe old pages for this chapter, insert fresh set (keeps reorder simple)
  await supabase.from("pages").delete().eq("chapter_id", chapterId);

  const { error: insErr } = await supabase.from("pages").insert(
    uploaded.map((p) => ({
      chapter_id: chapterId,
      page_number: p.page_number,
      image_url: p.image_url,
    }))
  );
  if (insErr) throw new Error(insErr.message);

  revalidatePath("/admin/chapters");
  return uploaded;
}

export async function appendChapterPages(chapterId: string, files: File[]) {
  const { supabase } = await requireAdmin();
  const admin = createAdminClient();

  const { data: chapter, error: chErr } = await supabase
    .from("chapters")
    .select("id, manga_id, chapter_number")
    .eq("id", chapterId)
    .single();
  if (chErr || !chapter) throw new Error("Chapter not found");

  const { data: existingPages } = await supabase
    .from("pages")
    .select("page_number")
    .eq("chapter_id", chapterId)
    .order("page_number", { ascending: false })
    .limit(1);
  let nextPageNumber = (existingPages?.[0]?.page_number ?? 0) + 1;

  const uploaded: { page_number: number; image_url: string }[] = [];

  for (const file of files) {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "webp";
    if (!["webp", "png", "jpg", "jpeg"].includes(ext)) {
      throw new Error(`Format tidak didukung: ${file.name}`);
    }

    const path = `${chapter.manga_id}/${chapter.chapter_number}/${String(nextPageNumber).padStart(3, "0")}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: upErr } = await admin.storage.from("chapters").upload(path, buffer, {
      contentType: file.type,
      upsert: true,
    });
    if (upErr) throw new Error(`Upload gagal untuk ${file.name}: ${upErr.message}`);

    const { data: pub } = admin.storage.from("chapters").getPublicUrl(path);
    uploaded.push({ page_number: nextPageNumber, image_url: pub.publicUrl });
    nextPageNumber++;
  }

  const { error: insErr } = await supabase.from("pages").insert(
    uploaded.map((p) => ({
      chapter_id: chapterId,
      page_number: p.page_number,
      image_url: p.image_url,
    }))
  );
  if (insErr) throw new Error(insErr.message);

  revalidatePath("/admin/chapters");
  revalidatePath("/chapter/[number]", "page");
  return uploaded;
}

export async function replacePageImage(pageId: string, file: File) {
  const { supabase } = await requireAdmin();
  const admin = createAdminClient();

  const { data: page, error: pageErr } = await supabase
    .from("pages")
    .select("*, chapter:chapters(manga_id, chapter_number)")
    .eq("id", pageId)
    .single();
  if (pageErr || !page) throw new Error("Halaman tidak ditemukan");

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "webp";
  if (!["webp", "png", "jpg", "jpeg"].includes(ext)) {
    throw new Error(`Format tidak didukung: ${file.name}`);
  }

  const chapter = (page as any).chapter;
  const path = `${chapter.manga_id}/${chapter.chapter_number}/${String(page.page_number).padStart(3, "0")}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: upErr } = await admin.storage.from("chapters").upload(path, buffer, {
    contentType: file.type,
    upsert: true,
  });
  if (upErr) throw new Error(upErr.message);

  const { data: pub } = admin.storage.from("chapters").getPublicUrl(path);
  const url = `${pub.publicUrl}?v=${Date.now()}`;

  const { error } = await supabase.from("pages").update({ image_url: url }).eq("id", pageId);
  if (error) throw new Error(error.message);

  revalidatePath("/admin/chapters");
  revalidatePath("/chapter/[number]", "page");
  return url;
}

export async function deletePageImage(pageId: string) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("pages").delete().eq("id", pageId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/chapters");
}

export async function getChapterPages(chapterId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pages")
    .select("*")
    .eq("chapter_id", chapterId)
    .order("page_number", { ascending: true });
  if (error) throw new Error(error.message);
  return data;
}

export async function getReadChapterIds(chapterIds: string[]) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || chapterIds.length === 0) return [];

  const { data, error } = await supabase.rpc("get_read_chapter_ids", {
    p_user_id: user.id,
    p_chapter_ids: chapterIds,
  });
  if (error) return [];
  return (data ?? []).map((d: any) => d.get_read_chapter_ids ?? d);
}
export async function reorderPages(chapterId: string, orderedPageIds: string[]) {
  const { supabase } = await requireAdmin();

  revalidatePath("/admin/chapters");
}

export async function publishChapter(chapterId: string, publish: boolean) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("chapters")
    .update({ is_published: publish })
    .eq("id", chapterId);
  if (error) throw new Error(error.message);

  revalidatePath("/");
  revalidatePath("/admin/chapters");
}

export async function updateChapter(chapterId: string, data: { chapterNumber?: number; title?: string }) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("chapters")
    .update({
      ...(data.chapterNumber !== undefined && { chapter_number: data.chapterNumber }),
      ...(data.title !== undefined && { title: data.title }),
    })
    .eq("id", chapterId);
  if (error) throw new Error(error.message);

  revalidatePath("/admin/chapters");
}

export async function deleteChapter(chapterId: string) {
  const { supabase } = await requireAdmin();
  const admin = createAdminClient();

  const { data: chapter } = await supabase
    .from("chapters")
    .select("manga_id, chapter_number")
    .eq("id", chapterId)
    .single();

  if (chapter) {
    const { data: files } = await admin.storage
      .from("chapters")
      .list(`${chapter.manga_id}/${chapter.chapter_number}`);
    if (files?.length) {
      await admin.storage
        .from("chapters")
        .remove(files.map((f: { name: string }) => `${chapter.manga_id}/${chapter.chapter_number}/${f.name}`));
    }
  }

  const { error } = await supabase.from("chapters").delete().eq("id", chapterId);
  if (error) throw new Error(error.message);

  revalidatePath("/");
  revalidatePath("/admin/chapters");
}
