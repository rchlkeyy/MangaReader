"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { toggleChapterLike, getChapterLikeState } from "@/actions/chapter-likes";

export function ChapterLikeButton({ chapterId }: { chapterId: string }) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getChapterLikeState(chapterId).then((res) => {
      setLiked(res.likedByMe);
      setCount(res.count);
    });
  }, [chapterId]);

  const handleClick = async () => {
    if (busy) return;
    setBusy(true);

    // optimistic update — langsung berubah di layar tanpa nunggu server
    const prevLiked = liked;
    const prevCount = count;
    setLiked(!prevLiked);
    setCount(prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1);

    try {
      const res = await toggleChapterLike(chapterId);
      setLiked(res.liked);
    } catch (err) {
      // rollback kalau gagal
      setLiked(prevLiked);
      setCount(prevCount);
      if (err instanceof Error && err.message.toLowerCase().includes("login")) {
        alert("Kamu harus login dulu untuk menyukai chapter ini");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      onClick={handleClick}
      className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm transition hover:bg-muted active:scale-95"
    >
      <Heart size={16} className={liked ? "fill-red-500 text-red-500" : ""} />
      {count} Suka
    </button>
  );
}
