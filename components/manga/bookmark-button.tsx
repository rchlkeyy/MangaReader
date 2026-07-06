"use client";

import { useEffect, useState, useTransition } from "react";
import { Bookmark } from "lucide-react";
import { toggleBookmark, isBookmarked } from "@/actions/reading";
import { cn } from "@/lib/utils/cn";

export function BookmarkButton({ chapterId, compact }: { chapterId: string; compact?: boolean }) {
  const [bookmarked, setBookmarked] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    isBookmarked(chapterId).then(setBookmarked);
  }, [chapterId]);

  return (
    <button
      disabled={pending}
      title={bookmarked ? "Hapus bookmark chapter ini" : "Bookmark chapter ini"}
      onClick={() =>
        startTransition(async () => {
          const res = await toggleBookmark(chapterId);
          setBookmarked(res.bookmarked);
        })
      }
      className={cn(
        "flex items-center gap-1.5 rounded-md text-sm transition disabled:opacity-50",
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
