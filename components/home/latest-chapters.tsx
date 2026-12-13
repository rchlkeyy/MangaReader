import Link from "next/link";
import { Eye, ArrowRight } from "lucide-react";
import type { Chapter } from "@/types/database";
import { cn } from "@/lib/utils/cn";
import { VfxField } from "@/components/vfx/vfx-field";

/** Piringan hitam: berputar saat kartu di-hover (yang terbaru selalu berputar = "now playing"). */
function Vinyl({ number, playing }: { number: number | string; playing: boolean }) {
  return (
    <span aria-hidden="true" className="relative block h-[5.5rem] w-[5.5rem] shrink-0 sm:h-24 sm:w-24">
      <span className="relative block h-full w-full overflow-hidden rounded-full">
        <span
          className={cn(
            "vinyl-disc vinyl-spin absolute inset-0 rounded-full border-[3px]",
            playing ? "is-playing border-lime" : "border-ink"
          )}
        >
          {/* label tengah */}
          <span className="absolute left-1/2 top-1/2 grid h-[44%] w-[44%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-jet bg-lime">
            <span className="h-[18%] w-[18%] rounded-full border border-jet bg-paper" />
          </span>
        </span>
        {/* kilau cahaya yang diam (tidak ikut berputar) */}
        <span className="pointer-events-none absolute inset-0 rounded-full [background:radial-gradient(ellipse_at_28%_22%,rgba(255,255,255,0.28),transparent_46%)]" />
      </span>
      {/* stiker nomor di pojok, tidak ikut berputar supaya tetap terbaca */}
      <span className="absolute -left-2 -top-2 -rotate-6 border-2 border-jet bg-lime px-1.5 py-px font-display text-[11px] font-extrabold leading-tight text-black shadow-[2px_2px_0_0_#0a0a0a]">
        {number}
      </span>
    </span>
  );
}

function Equalizer() {
  return (
    <span aria-hidden="true" className="ml-auto flex h-3.5 items-end gap-[2px]">
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className="eq-bar h-full w-[3px] bg-current"
          style={{ animationDelay: `${i * -0.23}s`, animationDuration: `${0.7 + i * 0.13}s` }}
        />
      ))}
    </span>
  );
}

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
          {chapters.map((ch, i) => {
            const latest = i === 0;
            return (
              <Link
                key={ch.id}
                href={`/chapter/${ch.chapter_number}`}
                className={cn(
                  "vinyl-card sticker sticker-press flex items-center gap-4 py-3.5 pl-5 pr-4",
                  latest && "playing bg-block text-blocktext"
                )}
              >
                <Vinyl number={ch.chapter_number} playing={latest} />

                <span className="flex min-w-0 flex-1 flex-col justify-center gap-0.5">
                  {latest ? (
                    <span className="mb-0.5 inline-flex w-fit items-center gap-1.5 bg-lime px-1.5 py-0.5 text-[10px] font-extrabold leading-none tracking-wide text-black dark:bg-jet dark:text-lime">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-black dark:bg-lime" />
                      NOW PLAYING
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold leading-none tracking-widest text-ink/50">
                      TRACK {ch.chapter_number}
                    </span>
                  )}
                  <span className="font-display text-lg font-extrabold leading-tight">
                    Chapter {ch.chapter_number}
                  </span>
                  {ch.title && (
                    <span className={cn("truncate text-sm font-medium", latest ? "text-blocktext/75" : "text-ink/70")}>
                      {ch.title}
                    </span>
                  )}
                  <span
                    className={cn(
                      "mt-1.5 flex items-center gap-1 text-xs font-semibold",
                      latest ? "text-blocktext" : "text-ink/60"
                    )}
                  >
                    <Eye size={13} /> {ch.views.toLocaleString("id-ID")}
                    <Equalizer />
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
