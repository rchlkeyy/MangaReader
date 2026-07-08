"use client";

import { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";
import { toggleBookmark, isBookmarked } from "@/actions/reading";
import { cn } from "@/lib/utils/cn";

export function BookmarkButton({ chapterId, compact }: { chapterId: string; compact?: boolean }) {
  const [bookmarked, setBookmarked] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    isBookmarked(chapterId).then(setBookmarked);
  }, [chapterId]);

  const handleClick = async () => {
    if (busy) return;
    setBusy(true);
    const prev = bookmarked;
    setBookmarked(!prev);
    try {
      const res = await toggleBookmark(chapterId);
      setBookmarked(res.bookmarked);
    } catch (err) {
      setBookmarked(prev);
      if (err instanceof Error && err.message.toLowerCase().includes("login")) {
        alert("Kamu harus login dulu untuk bookmark");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      title={bookmarked ? "Hapus bookmark chapter ini" : "Bookmark chapter ini"}
      onClick={handleClick}
      className={cn(
        "flex items-center gap-1.5 rounded-md text-sm transition active:scale-95",
        compact ? "p-1.5" : "border border-border px-4 py-2 font-medium hover:bg-muted",
        bookmarked && !compact && "border-primary bg-primary/10 text-primary",
        bookmarked && compact && "text-primary"
      )}
    >
      <Bookmark size={compact ? 17 : 16} className={bookmarked ? "fill-primary" : ""} />
      {!compact && (bookmarked ? "Tersimpan" : "Bookmark Chapter")}
    </button>
  );
}
