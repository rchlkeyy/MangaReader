"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const rateSchema = z.object({
  mangaId: z.string().uuid(),
  score: z.number().int().min(1).max(5),
});

export async function rateManga(mangaId: string, score: number) {
  const parsed = rateSchema.parse({ mangaId, score });
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Kamu harus login untuk memberi rating");

  const { error } = await supabase
    .from("ratings")
    .upsert(
      { manga_id: parsed.mangaId, user_id: user.id, score: parsed.score },
      { onConflict: "manga_id,user_id" }
    );

  if (error) throw new Error(error.message);
  revalidatePath("/");
}

export async function getMyRating(mangaId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("ratings")
    .select("score")
    .eq("manga_id", mangaId)
    .eq("user_id", user.id)
    .maybeSingle();

  return data?.score ?? null;
}

export async function getRatingDistribution(mangaId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("ratings")
    .select("score")
    .eq("manga_id", mangaId);

  if (error) throw new Error(error.message);

  const distribution = [1, 2, 3, 4, 5].map((star) => ({
    star,
    count: data?.filter((r) => r.score === star).length ?? 0,
  }));

  return distribution;
}
