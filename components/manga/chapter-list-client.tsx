"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ArrowUpDown, Eye, Share2, Check, Heart } from "lucide-react";
import type { Chapter } from "@/types/database";
import { cn } from "@/lib/utils/cn";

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

export function ChapterListClient({
  initialChapters,
  initialPage = 1,
}: {
  initialChapters: Chapter[];
  initialPage?: number;
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortMode>("desc");
  const [page, setPage] = useState(initialPage);
  const [copiedId, setCopiedId] = useState<string | null>(null);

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

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const shareChapter = async (chapterId: string, chapterNumber: number) => {
    const url = `${location.origin}/chapter/${chapterNumber}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(chapterId);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Cari chapter</span>
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Cari chapter..."
            className="sticker w-full py-2.5 pl-10 pr-3 text-sm font-semibold outline-none placeholder:text-ink/50 focus:bg-lime-pale"
          />
        </label>
        <div role="group" aria-label="Urutkan chapter" className="sticker flex">
          {(Object.keys(SORT_LABEL) as SortMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setSort(mode)}
              aria-pressed={sort === mode}
              className={cn(
                "px-4 py-2.5 text-sm font-bold transition",
                sort === mode ? "bg-block text-blocktext" : "hover:bg-lime-pale"
              )}
            >
              {SORT_LABEL[mode]}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {paginated.map((c) => (
          <div
            key={c.id}
            style={{ "--stub": "5.25rem" } as React.CSSProperties}
            className="sticker sticker-press group relative flex items-stretch overflow-hidden sm:[--stub:6rem]"
          >
            {/* sobekan tiket: dua lekukan di garis perforasi */}
            <span
              aria-hidden="true"
              className="absolute -top-3 left-[calc(var(--stub)-0.8rem)] z-10 h-6 w-6 rounded-full border-[3px] border-ink bg-background"
            />
            <span
              aria-hidden="true"
              className="absolute -bottom-3 left-[calc(var(--stub)-0.8rem)] z-10 h-6 w-6 rounded-full border-[3px] border-ink bg-background"
            />

            <Link href={`/chapter/${c.chapter_number}`} className="flex min-w-0 flex-1 items-stretch">
              <span className="flex w-[var(--stub)] shrink-0 flex-col items-center justify-center gap-0.5 border-r-[3px] border-dashed border-blocktext bg-block text-blocktext transition-colors group-hover:bg-lime group-hover:text-black">
                <span className="text-[8px] font-bold leading-none tracking-[0.25em] opacity-70">CH.</span>
                <span className="font-display text-2xl font-extrabold leading-none">{c.chapter_number}</span>
              </span>
              <span className="min-w-0 flex-1 px-4 py-3">
                <span className="block font-display text-lg font-bold leading-tight">Chapter {c.chapter_number}</span>
                {c.title && <span className="block truncate text-sm font-medium text-ink/70">{c.title}</span>}
              </span>
            </Link>
            <div className="flex items-center gap-3 pr-4 text-xs font-bold">
              <span className="flex items-center gap-1" title="Suka">
                <Heart size={13} /> {c.like_count ?? 0}
              </span>
              <span className="hidden items-center gap-1 xs:flex" title="Dibaca">
                <Eye size={13} /> {c.views}
              </span>
              <button
                onClick={() => shareChapter(c.id, c.chapter_number)}
                className="relative z-20 grid h-8 w-8 place-items-center border-2 border-ink transition hover:bg-block hover:text-blocktext"
                title="Bagikan (salin link)"
                aria-label={`Salin link chapter ${c.chapter_number}`}
              >
                {copiedId === c.id ? <Check size={14} /> : <Share2 size={14} />}
              </button>
            </div>
          </div>
        ))}
        {paginated.length === 0 && (
          <p className="sticker p-5 text-sm font-semibold">
            Tidak ada chapter yang cocok. Coba kata kunci lain.
          </p>
        )}
      </div>

      {totalPages > 1 && (
        <nav aria-label="Halaman" className="mt-10 flex flex-wrap justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={p === 1 ? "/chapters" : `/chapters?page=${p}`}
              scroll={false}
              aria-current={p === safePage ? "page" : undefined}
              onClick={(e) => {
                // tetap instan di browser, tapi href-nya asli biar bisa di-crawl Google
                e.preventDefault();
                setPage(p);
                window.history.replaceState(null, "", p === 1 ? "/chapters" : `/chapters?page=${p}`);
              }}
              className={cn(
                "grid h-10 min-w-10 place-items-center border-[3px] border-ink px-2 text-sm font-bold transition",
                p === safePage ? "bg-block text-blocktext shadow-sticker-white" : "bg-paper hover:bg-lime-pale"
              )}
            >
              {p}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
