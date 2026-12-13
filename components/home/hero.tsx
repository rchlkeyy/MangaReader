import Image from "next/image";
import Link from "next/link";
import { Eye, BookOpen } from "lucide-react";
import { RatingPopover } from "@/components/manga/rating-popover";
import { MangaLinkButtons } from "@/components/manga/manga-link-buttons";
import { Burst } from "@/components/ui/burst";
import { VfxField } from "@/components/vfx/vfx-field";
import type { getMangaWithStats } from "@/services/manga-service";
import type { Chapter, MangaLink } from "@/types/database";

type MangaWithStats = Awaited<ReturnType<typeof getMangaWithStats>>;

export function Hero({
  manga,
  latestChapter,
  links,
}: {
  manga: MangaWithStats;
  latestChapter?: Pick<Chapter, "chapter_number"> | null;
  links: MangaLink[];
}) {
  const banner = manga.banner_image_url ?? manga.banner_mobile_url;

  return (
    <section className="relative isolate overflow-hidden border-b-[3px] border-ink">
      {banner && (
        <div data-vfx-ignore className="absolute inset-0 -z-20">
          {manga.banner_mobile_url && (
            <Image
              src={manga.banner_mobile_url}
              alt=""
              fill
              priority
              className="object-cover object-center opacity-20 mix-blend-multiply grayscale sm:hidden"
            />
          )}
          <Image
            src={banner}
            alt=""
            fill
            priority
            className={`object-cover object-center opacity-20 mix-blend-multiply grayscale ${
              manga.banner_mobile_url ? "hidden sm:block" : ""
            }`}
          />
        </div>
      )}

      {/* lantai berlian, memudar ke pinggir */}
      <div
        aria-hidden="true"
        data-vfx-ignore
        className="diamonds inset-y-0 right-0 -z-10 w-full opacity-90 md:w-[62%] [mask-image:radial-gradient(closest-side,black_35%,transparent)]"
      />
      <VfxField count={5} />

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 md:grid-cols-[1.2fr_0.8fr] md:py-20">
        <div className="min-w-0">
          {manga.genres.length > 0 && (
            <ul className="mb-5 flex flex-wrap gap-2">
              {manga.genres.map((g: string) => (
                <li key={g} className="border-2 border-ink bg-paper px-2.5 py-0.5 text-xs font-bold">
                  {g}
                </li>
              ))}
            </ul>
          )}

          <h1 className="font-display text-[clamp(2.5rem,7vw,5.25rem)] font-extrabold leading-[0.92] tracking-tight [text-wrap:balance]">
            {manga.title}
          </h1>
          {manga.alternative_title && (
            <p className="mt-3 text-base font-semibold text-ink/70">{manga.alternative_title}</p>
          )}

          <p className="mt-6 max-w-xl text-[15px] font-medium leading-relaxed line-clamp-4">
            {manga.description}
          </p>

          <p className="mt-5 inline-flex items-center gap-1.5 bg-block px-2.5 py-1 text-xs font-bold text-blocktext">
            <Eye size={14} /> {manga.total_views.toLocaleString("id-ID")} views
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {latestChapter && (
              <Link
                href={`/chapter/${latestChapter.chapter_number}`}
                className="inline-flex items-center gap-2.5 border-[3px] border-ink bg-block px-6 py-3 font-display text-base font-bold text-blocktext shadow-sticker-white transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#fff] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
              >
                <BookOpen size={18} /> Baca Chapter Terbaru
              </Link>
            )}
            <RatingPopover
              mangaId={manga.id}
              averageRating={manga.average_rating}
              totalRatings={manga.total_ratings}
            />
          </div>

          {links.length > 0 && (
            <div className="mt-4">
              <MangaLinkButtons links={links} />
            </div>
          )}
        </div>

        <div className="relative mx-auto w-56 sm:w-64 md:w-full md:max-w-[19rem]">
          <div className="animate-stick-in border-[3px] border-ink bg-paper p-2 shadow-sticker-lg">
            <div className="relative aspect-[13/18] overflow-hidden bg-lime-pale">
              {manga.cover_image_url ? (
                <Image
                  src={manga.cover_image_url}
                  alt={`${manga.title} Bahasa Indonesia Sub Indo`}
                  fill
                  priority
                  sizes="(max-width: 768px) 256px, 304px"
                  className="object-cover"
                />
              ) : (
                <span className="absolute inset-0 grid place-items-center font-display text-8xl font-extrabold">
                  {manga.title.slice(0, 1)}
                </span>
              )}
            </div>
          </div>

          {latestChapter && (
            <Burst
              tone="ink"
              className="absolute -right-6 -top-9 h-28 w-28 animate-burst-pop sm:-right-10 sm:h-32 sm:w-32"
            >
              <span className="block text-[10px] font-bold tracking-wide">BARU</span>
              <span className="block font-display text-2xl font-extrabold">
                Ch.{latestChapter.chapter_number}
              </span>
            </Burst>
          )}
        </div>
      </div>
    </section>
  );
}
