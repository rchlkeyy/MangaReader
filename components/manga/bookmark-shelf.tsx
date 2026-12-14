import Link from "next/link";
import { Bookmark as BookmarkIcon, Eye } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export type BookmarkItem = {
  id: string;
  chapterNumber: number | string;
  title: string | null;
  views?: number;
};

const TILTS = [-1.8, 1.2, -0.8, 1.8, -1.3, 0.9];
const STRIPES = ["bg-lime", "bg-paper", "bg-block"];

/** Gulungan pita: berputar saat kaset di-hover. */
function Reel() {
  return (
    <span className="vinyl-spin relative block h-8 w-8 rounded-full border-2 border-white [background:repeating-conic-gradient(#fff_0_14deg,transparent_14deg_60deg)]">
      <span className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-jet" />
    </span>
  );
}

export function BookmarkShelf({ items }: { items: BookmarkItem[] }) {
  if (items.length === 0) {
    return (
      <p className="sticker p-5 text-sm font-semibold">
        Rak kasetnya masih kosong. Buka halaman baca chapter dan klik ikon bookmark di kontrol atas, nanti
        chapternya masuk ke sini.
      </p>
    );
  }

  return (
    <div className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((b, i) => (
        <Link
          key={b.id}
          href={`/chapter/${b.chapterNumber}`}
          aria-label={`Chapter ${b.chapterNumber}${b.title ? `: ${b.title}` : ""}`}
          style={{ "--tilt": `${TILTS[i % TILTS.length]}deg` } as React.CSSProperties}
          className={cn(
            "vinyl-card group relative block rotate-[var(--tilt)] transition duration-200",
            "hover:-translate-y-1.5 hover:rotate-0 active:scale-[0.98]"
          )}
        >
          {/* pita penanda */}
          <BookmarkIcon
            aria-hidden="true"
            size={30}
            strokeWidth={2.4}
            className="absolute -top-2 right-5 z-10 fill-lime text-ink drop-shadow-[2px_2px_0_rgb(var(--ink))]"
          />

          <span className="relative block overflow-hidden rounded-xl border-[3px] border-ink bg-paper text-ink shadow-sticker transition-shadow group-hover:shadow-sticker-lg">
            {/* sekrup */}
            {["left-2 top-2", "right-2 top-2", "left-2 bottom-2", "right-2 bottom-2"].map((pos) => (
              <span
                key={pos}
                aria-hidden="true"
                className={cn("absolute h-2 w-2 rounded-full border border-ink/40 bg-ink/10", pos)}
              />
            ))}

            {/* label kaset */}
            <span className="mx-5 mt-5 block border-2 border-ink bg-lime-pale">
              <span className={cn("block h-2.5 border-b-2 border-ink", STRIPES[i % STRIPES.length])} />
              <span className="block px-3 pb-2 pt-1.5">
                <span className="block font-display text-lg font-extrabold leading-tight">
                  Chapter {b.chapterNumber}
                </span>
                <span className="block truncate text-xs font-semibold text-ink/70">{b.title ?? "Tanpa judul"}</span>
                {b.views !== undefined && (
                  <span className="mt-1 flex items-center gap-1 text-[11px] font-bold text-ink/60">
                    <Eye size={12} /> {b.views.toLocaleString("id-ID")}
                  </span>
                )}
              </span>
            </span>

            {/* jendela pita */}
            <span className="relative mx-auto mt-3.5 flex h-11 w-[78%] items-center justify-between rounded-full border-2 border-ink bg-jet px-2.5">
              <Reel />
              <span aria-hidden="true" className="absolute left-1/2 top-1/2 h-px w-[28%] -translate-x-1/2 bg-white/40" />
              <Reel />
            </span>

            {/* dasar kaset */}
            <span
              aria-hidden="true"
              className="mx-auto mt-3.5 flex h-6 w-[70%] items-center justify-around bg-block [clip-path:polygon(0_0,100%_0,90%_100%,10%_100%)]"
            >
              <span className="h-2 w-2 rounded-full bg-paper" />
              <span className="h-2 w-2 rounded-full bg-paper" />
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}
