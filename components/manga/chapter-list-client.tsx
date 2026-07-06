"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ArrowUpDown, Eye, Share2, Copy, MessageCircle, Twitter, Facebook, Check } from "lucide-react";
import type { Chapter } from "@/types/database";
import { differenceInHours } from "date-fns";

const PAGE_SIZE = 20;

export function ChapterListClient({ initialChapters }: { initialChapters: Chapter[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [shareOpenId, setShareOpenId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = initialChapters.filter((c) => {
      if (!query) return true;
      const q = query.toLowerCase();
      return (
        c.title?.toLowerCase().includes(q) ||
        c.chapter_number.toString().includes(q)
      );
    });
    list = [...list].sort((a, b) =>
      sort === "asc" ? a.chapter_number - b.chapter_number : b.chapter_number - a.chapter_number
    );
    return list;
  }, [initialChapters, query, sort]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  const share = async (chapterId: string, chapterNumber: number, platform: "copy" | "discord" | "twitter" | "facebook") => {
    const url = `${location.origin}/chapter/${chapterNumber}`;
    if (platform === "copy") {
      await navigator.clipboard.writeText(url);
      setCopiedId(chapterId);
      setTimeout(() => setCopiedId(null), 1500);
      setShareOpenId(null);
      return;
    }
    if (platform === "discord") {
      await navigator.clipboard.writeText(url);
      alert("Link disalin! Tempel link ini di Discord.");
      setShareOpenId(null);
      return;
    }
    const links = {
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    };
    window.open(links[platform as "twitter" | "facebook"], "_blank");
    setShareOpenId(null);
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Cari chapter..."
            className="w-full rounded-md border border-border bg-background py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <button
          onClick={() => setSort((s) => (s === "asc" ? "desc" : "asc"))}
          className="flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-sm"
        >
          <ArrowUpDown size={14} /> {sort === "asc" ? "Terlama" : "Terbaru"}
        </button>
      </div>

      <div className="space-y-2">
        {paginated.map((c) => {
          const isNew = differenceInHours(new Date(), new Date(c.released_at)) < 48;
          return (
            <div key={c.id} className="glass relative flex items-center justify-between rounded-lg p-3">
              <Link href={`/chapter/${c.chapter_number}`} className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium">Chapter {c.chapter_number}</span>
                  {isNew && (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-white">
                      NEW
                    </span>
                  )}
                </div>
                {c.title && <p className="text-sm text-muted-foreground">{c.title}</p>}
              </Link>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Eye size={13} /> {c.views}
                </span>
                <div className="relative">
                  <button onClick={() => setShareOpenId(shareOpenId === c.id ? null : c.id)} title="Bagikan">
                    {copiedId === c.id ? <Check size={14} className="text-green-500" /> : <Share2 size={14} />}
                  </button>
                  {shareOpenId === c.id && (
                    <div className="glass absolute right-0 top-6 z-20 w-40 rounded-lg p-1 shadow-lg">
                      <button
                        onClick={() => share(c.id, c.chapter_number, "copy")}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-muted"
                      >
                        <Copy size={13} /> Salin Link
                      </button>
                      <button
                        onClick={() => share(c.id, c.chapter_number, "discord")}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-muted"
                      >
                        <MessageCircle size={13} /> Discord
                      </button>
                      <button
                        onClick={() => share(c.id, c.chapter_number, "twitter")}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-muted"
                      >
                        <Twitter size={13} /> Twitter
                      </button>
                      <button
                        onClick={() => share(c.id, c.chapter_number, "facebook")}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-muted"
                      >
                        <Facebook size={13} /> Facebook
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {paginated.length === 0 && (
          <p className="text-sm text-muted-foreground">Tidak ada chapter yang cocok.</p>
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-6 flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`rounded-md px-3 py-1 text-sm ${p === page ? "bg-primary text-white" : "border border-border"}`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
