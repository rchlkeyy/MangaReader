"use client";

import { PageShell } from "@/components/layout/page-shell";
import { BookmarkShelf } from "@/components/manga/bookmark-shelf";
import { GuestNotice } from "@/components/library/guest-notice";
import { useLocalLibrary } from "@/components/library/use-local-library";
import { getLocalBookmarks } from "@/lib/local-library";

/** Halaman bookmark untuk pengunjung yang belum login (data dari browser). */
export function GuestBookmarks() {
  const bookmarks = useLocalLibrary(getLocalBookmarks);
  const items = (bookmarks ?? []).map((b) => ({
    id: b.chapterId,
    chapterNumber: b.chapterNumber,
    title: b.title,
  }));

  return (
    <PageShell
      title="Bookmark"
      subtitle="Chapter yang kamu simpan, siap dibaca lagi kapan saja."
      count={items.length}
      countLabel="BOOKMARK"
      seed={13}
    >
      <GuestNotice what="bookmark" redirect="/bookmarks" />
      {bookmarks !== null && <BookmarkShelf items={items} />}
    </PageShell>
  );
}
