import { createClient } from "@/lib/supabase/server";
import { PageShell } from "@/components/layout/page-shell";
import { BookmarkShelf } from "@/components/manga/bookmark-shelf";
import { GuestBookmarks } from "@/components/library/guest-bookmarks";

export const metadata = { title: "Bookmark" };

export default async function BookmarksPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  // belum login: tampilkan bookmark yang tersimpan di browser (tidak perlu login)
  if (!user) return <GuestBookmarks />;

  const { data: bookmarks } = await supabase
    .from("bookmarks")
    .select("*, chapter:chapters(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const items = (bookmarks ?? []).map((b: any) => ({
    id: b.id as string,
    chapterNumber: b.chapter.chapter_number as number,
    title: (b.chapter.title ?? null) as string | null,
    views: (b.chapter.views ?? 0) as number,
  }));

  return (
    <PageShell
      title="Bookmark"
      subtitle="Chapter yang kamu simpan, siap dibaca lagi kapan saja."
      count={items.length}
      countLabel="BOOKMARK"
      seed={13}
    >
      <BookmarkShelf items={items} />
    </PageShell>
  );
}
