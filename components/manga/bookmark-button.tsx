"use client";

import { useEffect, useState, useTransition } from "react";
import { Bookmark } from "lucide-react";
import { toggleBookmark, isBookmarked } from "@/actions/reading";
import { cn } from "@/lib/utils/cn";

export function BookmarkButton({ mangaId }: { mangaId: string }) {
  const [bookmarked, setBookmarked] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    isBookmarked(mangaId).then(setBookmarked);
  }, [mangaId]);

  return (
    <button
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const res = await toggleBookmark(mangaId);
          setBookmarked(res.bookmarked);
        })
      }
      className={cn(
        "flex items-center gap-2 rounded-md border border-border px-5 py-2.5 text-sm font-medium transition hover:bg-muted disabled:opacity-50",
        bookmarked && "border-primary bg-primary/10 text-primary"
      )}
    >
      <Bookmark size={16} className={bookmarked ? "fill-primary" : ""} />
      {bookmarked ? "Tersimpan" : "Bookmark"}
    </button>
  );
}
