"use server";

import { createClient, createAdminClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") throw new Error("Forbidden: admin only");
  return supabase;
}

export async function getMangaLinks(mangaId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("manga_links")
    .select("*")
    .eq("manga_id", mangaId)
    .order("sort_order", { ascending: true });
  if (error) throw new Error(error.message);
  return data;
}

export async function addMangaLink(mangaId: string, label: string, url: string, icon: string) {
  const supabase = await requireAdmin();
  const { data: existing } = await supabase
    .from("manga_links")
    .select("sort_order")
    .eq("manga_id", mangaId)
    .order("sort_order", { ascending: false })
    .limit(1);
  const nextOrder = (existing?.[0]?.sort_order ?? -1) + 1;

  const { error } = await supabase
    .from("manga_links")
    .insert({ manga_id: mangaId, label, url, icon, sort_order: nextOrder });
  if (error) throw new Error(error.message);
  revalidatePath("/");
}

export async function deleteMangaLink(linkId: string) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("manga_links").delete().eq("id", linkId);
  if (error) throw new Error(error.message);
  revalidatePath("/");
}

export async function uploadLoadingIcon(mangaId: string, file: File) {
  const supabase = await requireAdmin();
  const admin = createAdminClient();

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "png";
  const path = `${mangaId}-loading.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: upErr } = await admin.storage.from("icons").upload(path, buffer, {
    contentType: file.type,
    upsert: true,
  });
  if (upErr) throw new Error(upErr.message);

  const { data: pub } = admin.storage.from("icons").getPublicUrl(path);
  const url = `${pub.publicUrl}?v=${Date.now()}`;

  const { error } = await supabase.from("manga").update({ loading_icon_url: url }).eq("id", mangaId);
  if (error) throw new Error(error.message);

  revalidatePath("/");
  revalidatePath("/admin/manga-settings");
  return url;
}

export async function uploadFavicon(mangaId: string, file: File) {
  const supabase = await requireAdmin();
  const admin = createAdminClient();
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "png";
  const path = `${mangaId}-favicon.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: upErr } = await admin.storage.from("icons").upload(path, buffer, {
    contentType: file.type,
    upsert: true,
  });
  if (upErr) throw new Error(upErr.message);

  const { data: pub } = admin.storage.from("icons").getPublicUrl(path);
  const url = `${pub.publicUrl}?v=${Date.now()}`;

  const { error } = await supabase.from("manga").update({ favicon_url: url }).eq("id", mangaId);
  if (error) throw new Error(error.message);

  revalidatePath("/");
  revalidatePath("/admin/manga-settings");
  return url;
}
