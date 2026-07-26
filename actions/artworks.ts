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

export async function getArtworks(mangaId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("artworks")
    .select("*")
    .eq("manga_id", mangaId)
    .order("sort_order", { ascending: true });
  if (error) throw new Error(error.message);
  return data;
}

export async function uploadArtwork(mangaId: string, file: File, title: string, description: string) {
  const supabase = await requireAdmin();
  const admin = createAdminClient();

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "webp";
  if (!["webp", "png", "jpg", "jpeg"].includes(ext)) {
    throw new Error("Format gambar tidak didukung");
  }

  const path = `${mangaId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: upErr } = await admin.storage.from("artworks").upload(path, buffer, {
    contentType: file.type,
  });
  if (upErr) throw new Error(upErr.message);

  const { data: pub } = admin.storage.from("artworks").getPublicUrl(path);

  const { data: existing } = await supabase
    .from("artworks")
    .select("sort_order")
    .eq("manga_id", mangaId)
    .order("sort_order", { ascending: false })
    .limit(1);
  const nextOrder = (existing?.[0]?.sort_order ?? -1) + 1;

  const { error } = await supabase.from("artworks").insert({
    manga_id: mangaId,
    title: title || null,
    description: description || null,
    image_url: pub.publicUrl,
    sort_order: nextOrder,
  });
  if (error) throw new Error(error.message);

  revalidatePath("/artwork");
  revalidatePath("/admin/artwork");
}

export async function deleteArtwork(artworkId: string) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("artworks").delete().eq("id", artworkId);
  if (error) throw new Error(error.message);
  revalidatePath("/artwork");
  revalidatePath("/admin/artwork");
}
