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

export async function getManga() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("manga").select("*").single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateMangaInfo(mangaId: string, formData: FormData) {
  const supabase = await requireAdmin();

  const genresRaw = formData.get("genres") as string;
  const genres = genresRaw ? genresRaw.split(",").map((g) => g.trim()).filter(Boolean) : [];

  const { error } = await supabase
    .from("manga")
    .update({
      title: formData.get("title"),
      seo_title: formData.get("seoTitle") || null,
      alternative_title: formData.get("alternativeTitle") || null,
      author: formData.get("author") || null,
      artist: formData.get("artist") || null,
      status: formData.get("status"),
      genres,
      description: formData.get("description") || null,
    })
    .eq("id", mangaId);

  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/admin/dashboard");
}

async function uploadImage(mangaId: string, file: File, bucket: "covers" | "banners") {
  const admin = createAdminClient();
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "webp";
  const path = `${mangaId}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await admin.storage.from(bucket).upload(path, buffer, {
    contentType: file.type,
    upsert: true,
  });
  if (error) throw new Error(error.message);

  const { data } = admin.storage.from(bucket).getPublicUrl(path);
  return `${data.publicUrl}?v=${Date.now()}`; // cache-bust
}

export async function updateMangaCover(mangaId: string, file: File) {
  const supabase = await requireAdmin();
  const url = await uploadImage(mangaId, file, "covers");
  const { error } = await supabase.from("manga").update({ cover_image_url: url }).eq("id", mangaId);
  if (error) throw new Error(error.message);
  revalidatePath("/");
}

export async function updateMangaBanner(mangaId: string, file: File) {
  const supabase = await requireAdmin();
  const url = await uploadImage(mangaId, file, "banners");
  const { error } = await supabase.from("manga").update({ banner_image_url: url }).eq("id", mangaId);
  if (error) throw new Error(error.message);
  revalidatePath("/");
}

export async function updateMangaBannerMobile(mangaId: string, file: File) {
  const supabase = await requireAdmin();
  const admin = createAdminClient();
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "webp";
  const path = `${mangaId}-mobile.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: upErr } = await admin.storage.from("banners").upload(path, buffer, {
    contentType: file.type,
    upsert: true,
  });
  if (upErr) throw new Error(upErr.message);

  const { data } = admin.storage.from("banners").getPublicUrl(path);
  const url = `${data.publicUrl}?v=${Date.now()}`;

  const { error } = await supabase.from("manga").update({ banner_mobile_url: url }).eq("id", mangaId);
  if (error) throw new Error(error.message);
  revalidatePath("/");
}
