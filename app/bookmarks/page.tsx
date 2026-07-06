import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

export const metadata = { title: "Bookmark" };

export default async function BookmarksPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirect=/bookmarks");

  const { data: bookmarks } = await supabase
    .from("bookmarks")
    .select("*, manga:manga(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Bookmark Saya</h1>
      {bookmarks?.length ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {bookmarks.map((b: any) => (
            <Link key={b.id} href="/" className="glass flex gap-3 rounded-lg p-3">
              {b.manga.cover_image_url && (
                <div className="relative h-24 w-16 shrink-0 overflow-hidden rounded-md">
                  <Image src={b.manga.cover_image_url} alt={b.manga.title} fill className="object-cover" />
                </div>
              )}
              <div>
                <p className="font-medium">{b.manga.title}</p>
                <p className="text-sm text-muted-foreground line-clamp-2">{b.manga.description}</p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Belum ada bookmark.</p>
      )}
    </div>
  );
}
