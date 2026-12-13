"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { toggleChapterLike, getChapterLikeState } from "@/actions/chapter-likes";

export function ChapterLikeButton({ chapterId }: { chapterId: string }) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getChapterLikeState(chapterId).then((res) => {
      setLiked(res.likedByMe);
      setCount(res.count);
      setIsLoggedIn(res.isLoggedIn);
    });
  }, [chapterId]);

  const handleClick = async () => {
    if (busy) return;

    // belum login: langsung kasih tau, jangan sok-sokan optimistic (biar gak "flicker berulang")
    if (isLoggedIn === false) {
      alert("Kamu harus login dulu untuk menyukai chapter ini");
      return;
    }

    setBusy(true);
    const prevLiked = liked;
    const prevCount = count;
    setLiked(!prevLiked);
    setCount(prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1);

    try {
      await toggleChapterLike(chapterId);
      // sinkronkan ulang dari server biar akurat (jaga-jaga ada like dari user lain barengan)
      const fresh = await getChapterLikeState(chapterId);
      setLiked(fresh.likedByMe);
      setCount(fresh.count);
    } catch (err) {
      setLiked(prevLiked);
      setCount(prevCount);
      alert(err instanceof Error ? err.message : "Gagal menyukai chapter ini");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`flex items-center gap-2 rounded-full border-2 px-5 py-2 text-sm font-bold transition active:scale-95 ${
        liked ? "border-lime bg-lime text-black" : "border-white/30 hover:border-lime hover:text-lime"
      }`}
    >
      <Heart size={16} className={liked ? "fill-ink" : ""} />
      {count} Suka
    </button>
  );
}
