import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Eye, Bookmark as BookmarkIcon } from "lucide-react";

export const metadata = { title: "Bookmark" };

export default async function BookmarksPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirect=/bookmarks");

  const { data: bookmarks } = await supabase
    .from("bookmarks")
    .select("*, chapter:chapters(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Chapter yang Dibookmark</h1>
      {bookmarks?.length ? (
        <div className="space-y-2">
          {bookmarks.map((b: any) => (
            <Link
              key={b.id}
              href={`/chapter/${b.chapter.chapter_number}`}
              className="glass flex items-center justify-between rounded-lg p-4"
            >
              <div className="flex items-center gap-3">
                <BookmarkIcon size={16} className="fill-primary text-primary" />
                <div>
                  <p className="font-medium">Chapter {b.chapter.chapter_number}</p>
                  {b.chapter.title && <p className="text-sm text-muted-foreground">{b.chapter.title}</p>}
                </div>
              </div>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Eye size={13} /> {b.chapter.views}
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Belum ada chapter yang dibookmark. Buka halaman baca chapter dan klik ikon bookmark di kontrol atas.
        </p>
      )}
    </div>
  );
}
