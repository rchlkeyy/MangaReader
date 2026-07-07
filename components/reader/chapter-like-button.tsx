"use client";

import { useEffect, useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { toggleChapterLike, getChapterLikeState } from "@/actions/chapter-likes";

export function ChapterLikeButton({ chapterId }: { chapterId: string }) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(0);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    getChapterLikeState(chapterId).then((res) => {
      setLiked(res.likedByMe);
      setCount(res.count);
    });
  }, [chapterId]);

  return (
    <button
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          try {
            const res = await toggleChapterLike(chapterId);
            setLiked(res.liked);
            setCount((c) => (res.liked ? c + 1 : Math.max(0, c - 1)));
          } catch {
            alert("Kamu harus login dulu untuk menyukai chapter ini");
          }
        })
      }
      className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm transition hover:bg-muted disabled:opacity-50"
    >
      <Heart size={16} className={liked ? "fill-red-500 text-red-500" : ""} />
      {count} Suka
    </button>
  );
}
