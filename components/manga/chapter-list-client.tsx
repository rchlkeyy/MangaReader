"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, ArrowUpDown, Eye, Share2, Check, Heart } from "lucide-react";
import type { Chapter } from "@/types/database";
import { differenceInHours } from "date-fns";
import { getReadChapterIds } from "@/actions/chapters";

const PAGE_SIZE = 20;
type SortMode = "asc" | "desc" | "popular";

const SORT_LABEL: Record<SortMode, string> = {
  desc: "Terbaru",
  asc: "Terlama",
  popular: "Terpopuler",
};

const NEXT_SORT: Record<SortMode, SortMode> = {
  desc: "asc",
  asc: "popular",
  popular: "desc",
};

export function ChapterListClient({ initialChapters }: { initialChapters: Chapter[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortMode>("desc");
  const [page, setPage] = useState(1);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    getReadChapterIds(initialChapters.map((c) => c.id)).then((ids) => setReadIds(new Set(ids)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    let list = initialChapters.filter((c) => {
      if (!query) return true;
      const q = query.toLowerCase();
      return c.title?.toLowerCase().includes(q) || c.chapter_number.toString().includes(q);
    });
    list = [...list].sort((a, b) => {
      if (sort === "popular") return (b.like_count ?? 0) - (a.like_count ?? 0);
      return sort === "asc" ? a.chapter_number - b.chapter_number : b.chapter_number - a.chapter_number;
    });
    return list;
  }, [initialChapters, query, sort]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  const shareChapter = async (chapterId: string, chapterNumber: number) => {
    const url = `${location.origin}/chapter/${chapterNumber}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(chapterId);
    setTimeout(() => setCopiedId(null), 1500);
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
          onClick={() => setSort((s) => NEXT_SORT[s])}
          className="flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-sm"
        >
          <ArrowUpDown size={14} /> {SORT_LABEL[sort]}
        </button>
      </div>

      <div className="space-y-2">
        {paginated.map((c) => {
          const isRecent = differenceInHours(new Date(), new Date(c.released_at)) < 48;
          const isNew = isRecent && !readIds.has(c.id);
          return (
            <div key={c.id} className="glass flex items-center justify-between rounded-lg p-3">
              <Link href={`/chapter/${c.chapter_number}`} className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium">Chapter {c.chapter_number}</span>
                  {isNew && (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-black">
                      NEW
                    </span>
                  )}
                </div>
                {c.title && <p className="text-sm text-muted-foreground">{c.title}</p>}
              </Link>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Heart size={13} /> {c.like_count ?? 0}
                </span>
                <span className="flex items-center gap-1">
                  <Eye size={13} /> {c.views}
                </span>
                <button onClick={() => shareChapter(c.id, c.chapter_number)} className="flex items-center gap-1" title="Bagikan (salin link)">
                  {copiedId === c.id ? <Check size={14} className="text-green-500" /> : <Share2 size={14} />}
                </button>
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
              className={`rounded-md px-3 py-1 text-sm ${p === page ? "bg-primary text-black" : "border border-border"}`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
