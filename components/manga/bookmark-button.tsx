"use client";

import { useEffect, useRef, useState } from "react";
import { Bookmark } from "lucide-react";
import { toggleBookmark, isBookmarked } from "@/actions/reading";
import { cn } from "@/lib/utils/cn";
import { useAuthUser } from "@/hooks/use-auth-user";
import { isLocalBookmarked, toggleLocalBookmark } from "@/lib/local-library";

export function BookmarkButton({
  chapterId,
  chapterNumber,
  title,
  compact,
}: {
  chapterId: string;
  /** dipakai untuk menyimpan bookmark di browser saat belum login */
  chapterNumber?: number;
  title?: string | null;
  compact?: boolean;
}) {
  const auth = useAuthUser();
  const [bookmarked, setBookmarked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const noteTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (!auth.ready) return;
    if (auth.userId) isBookmarked(chapterId).then(setBookmarked);
    else setBookmarked(isLocalBookmarked(chapterId));
  }, [chapterId, auth.ready, auth.userId]);

  useEffect(() => () => clearTimeout(noteTimer.current), []);

  const showNote = (text: string) => {
    setNote(text);
    clearTimeout(noteTimer.current);
    noteTimer.current = setTimeout(() => setNote(null), 2600);
  };

  const toggleLocal = () => {
    if (chapterNumber === undefined) return;
    const saved = toggleLocalBookmark({ chapterId, chapterNumber, title: title ?? null });
    setBookmarked(saved);
    if (saved) showNote("Tersimpan di browser ini");
  };

  const handleClick = async () => {
    if (busy || !auth.ready) return;
    if (!auth.userId) {
      toggleLocal(); // belum login: simpan di browser
      return;
    }
    setBusy(true);
    const prev = bookmarked;
    setBookmarked(!prev);
    try {
      const res = await toggleBookmark(chapterId);
      setBookmarked(res.bookmarked);
    } catch (err) {
      setBookmarked(prev);
      // sesi sudah habis: simpan di browser saja daripada gagal
      if (err instanceof Error && err.message.toLowerCase().includes("login")) toggleLocal();
    } finally {
      setBusy(false);
    }
  };

  return (
    <span className="relative inline-flex">
      <button
        title={bookmarked ? "Hapus bookmark chapter ini" : "Bookmark chapter ini"}
        aria-label={bookmarked ? "Hapus bookmark chapter ini" : "Bookmark chapter ini"}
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
      {note && (
        <span
          role="status"
          className="absolute right-0 top-full z-30 mt-1.5 whitespace-nowrap border-2 border-jet bg-lime px-2 py-1 text-xs font-bold text-black shadow-[2px_2px_0_0_#0a0a0a] animate-fade-in"
        >
          {note}
        </span>
      )}
    </span>
  );
}
