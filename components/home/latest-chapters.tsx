import Link from "next/link";
import { Eye, ArrowRight } from "lucide-react";
import type { Chapter } from "@/types/database";
import { cn } from "@/lib/utils/cn";
import { VfxField } from "@/components/vfx/vfx-field";

export function LatestChapters({ chapters }: { chapters: Chapter[] }) {
  return (
    <section className="relative isolate">
      <VfxField count={3} />
      <div className="mx-auto max-w-6xl px-4 py-14">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="font-display text-4xl font-extrabold leading-none tracking-tight sm:text-5xl">
          Chapter Terbaru
        </h2>
        <Link
          href="/chapters"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border-2 border-ink px-4 py-1.5 text-sm font-bold transition hover:bg-block hover:text-blocktext"
        >
          Lihat Semua <ArrowRight size={14} />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {chapters.map((ch, i) => (
          <Link
            key={ch.id}
            href={`/chapter/${ch.chapter_number}`}
            className={cn(
              "sticker sticker-press flex items-stretch",
              i === 0 && "bg-block text-blocktext"
            )}
          >
            <span
              className={cn(
                "grid min-w-[5rem] place-items-center border-r-[3px] border-ink px-3 font-display text-3xl font-extrabold",
                i === 0 ? "bg-lime text-black" : "bg-block text-blocktext"
              )}
            >
              {ch.chapter_number}
            </span>
            <span className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 px-4 py-3.5">
              <span className="font-display text-lg font-bold leading-tight">Chapter {ch.chapter_number}</span>
              {ch.title && (
                <span className={cn("truncate text-sm font-medium", i === 0 ? "text-blocktext/70" : "text-ink/70")}>
                  {ch.title}
                </span>
              )}
              <span className={cn("mt-1 flex items-center gap-1 text-xs font-semibold", i === 0 ? "text-blocktext" : "text-ink/60")}>
                <Eye size={13} /> {ch.views.toLocaleString("id-ID")}
              </span>
            </span>
          </Link>
        ))}
      </div>
      </div>
    </section>
  );
}
