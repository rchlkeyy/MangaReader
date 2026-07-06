import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const { data: chapters } = await supabase
    .from("chapters")
    .select("chapter_number, updated_at")
    .eq("is_published", true);

  const chapterUrls: MetadataRoute.Sitemap = (chapters ?? []).map((c) => ({
    url: `${baseUrl}/chapter/${c.chapter_number}`,
    lastModified: c.updated_at,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [
    { url: baseUrl, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/chapters`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/bookmarks`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    ...chapterUrls,
  ];
}
