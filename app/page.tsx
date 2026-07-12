import Image from "next/image";
import Link from "next/link";
import { getMangaWithStats, getLatestChapters } from "@/services/manga-service";
import { getMangaLinks } from "@/actions/manga-links";
import { getAllChapterComments } from "@/actions/comments";
import { Eye, BookOpen, ArrowRight, ShieldCheck, UserCircle } from "lucide-react";
import { RatingPopover } from "@/components/manga/rating-popover";
import { MangaLinkButtons } from "@/components/manga/manga-link-buttons";
import { parseCommentPreview } from "@/lib/utils/comment-preview";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const manga = await getMangaWithStats();
  const seoTitle = manga.seo_title || manga.title;
  return {
    title: { absolute: seoTitle },
    description: manga.description ?? undefined,
    keywords: [
      manga.title,
      manga.alternative_title,
      `${manga.title} Bahasa Indonesia`,
      `${manga.title} Sub Indo`,
      `Baca ${manga.title} online`,
      ...manga.genres,
    ].filter(Boolean) as string[],
    openGraph: {
      title: seoTitle,
      description: manga.description ?? undefined,
      images: manga.banner_image_url ? [manga.banner_image_url] : undefined,
    },
  };
}

export default async function HomePage() {
  const manga = await getMangaWithStats();
  const chapters = await getLatestChapters(6);
  const links = await getMangaLinks(manga.id);
  const { comments } = await getAllChapterComments(1);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ComicSeries",
    name: manga.title,
    alternateName: [
      manga.alternative_title,
      `${manga.title} Bahasa Indonesia`,
      `${manga.title} Sub Indo`,
      `${manga.title} Sub Indonesia`,
      `${manga.title} Bahasa Indo`,
      `${manga.title} Indonesia`,
      `Baca ${manga.title} Bahasa Indonesia`,
      `Baca ${manga.title} Bahasa Indo`,
      `Baca ${manga.title} Sub Indo`,
      `Baca ${manga.title} Sub Indonesia`,
    ].filter(Boolean),
    author: manga.author,
    description: manga.description,
    aggregateRating: manga.total_ratings
      ? {
          "@type": "AggregateRating",
          ratingValue: manga.average_rating,
          ratingCount: manga.total_ratings,
        }
      : undefined,
  };

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Hero */}
      <section className="relative overflow-hidden">
        {(manga.banner_mobile_url ?? manga.banner_image_url) && (
          <div className="absolute inset-0 -z-10">
            {manga.banner_mobile_url && (
              <Image
                src={manga.banner_mobile_url}
                alt=""
                fill
                priority
                className="object-cover object-center opacity-25 sm:hidden"
              />
            )}
            <Image
              src={manga.banner_image_url ?? manga.banner_mobile_url!}
              alt=""
              fill
              priority
              className={`object-cover object-center opacity-25 ${manga.banner_mobile_url ? "hidden sm:block" : ""}`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
          </div>
        )}

        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 md:flex-row md:items-end">
          {manga.cover_image_url && (
            <div className="relative mx-auto h-72 w-52 shrink-0 overflow-hidden rounded-lg shadow-2xl ring-1 ring-border animate-fade-in md:mx-0">
              <Image src={manga.cover_image_url} alt={`${manga.title} Bahasa Indonesia Sub Indo`} fill className="object-cover" />
            </div>
          )}

          <div className="flex-1 animate-slide-up">
            <div className="mb-2 flex flex-wrap gap-2">
              {manga.genres.map((g: string) => (
                <span key={g} className="rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">
                  {g}
                </span>
              ))}
            </div>
            <h1 className="text-3xl font-bold md:text-4xl">{manga.title}</h1>
            {manga.alternative_title && (
              <p className="mt-1 text-muted-foreground">{manga.alternative_title}</p>
            )}
            <p className="mt-4 max-w-2xl text-sm text-muted-foreground line-clamp-3">{manga.description}</p>

            <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <Eye size={16} /> {manga.total_views.toLocaleString("id-ID")} views
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {chapters[0] && (
                <Link
                  href={`/chapter/${chapters[0].chapter_number}`}
                  className="flex items-center gap-2 rounded-md bg-gradient-to-r from-primary to-accent px-5 py-2.5 text-sm font-medium text-black transition hover:opacity-90"
                >
                  <BookOpen size={16} /> Baca Chapter Terbaru
                </Link>
              )}
              <RatingPopover mangaId={manga.id} averageRating={manga.average_rating} totalRatings={manga.total_ratings} />
            </div>

            {links.length > 0 && (
              <div className="mt-4">
                <MangaLinkButtons links={links} />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Latest chapters */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Chapter Terbaru</h2>
          <Link href="/chapters" className="flex items-center gap-1 text-sm text-primary">
            Lihat Semua <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          {chapters.map((ch) => (
            <Link
              key={ch.id}
              href={`/chapter/${ch.chapter_number}`}
              className="glass flex items-center justify-between rounded-lg p-4 transition hover:-translate-y-0.5"
            >
              <div>
                <p className="font-medium">Chapter {ch.chapter_number}</p>
                {ch.title && <p className="text-sm text-muted-foreground">{ch.title}</p>}
              </div>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Eye size={13} /> {ch.views}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Comments preview */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Komentar Pembaca</h2>
          <Link href="/comments" className="flex items-center gap-1 text-sm text-primary">
            Semua Komentar <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {comments.slice(0, 4).map((c: any) => {
            const { text, mediaUrls } = parseCommentPreview(c.content);
            return (
              <Link
                key={c.id}
                href={`/chapter/${c.chapter?.chapter_number}#comment-${c.id}`}
                className="glass min-w-0 rounded-lg p-4 transition hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    {c.author?.avatar_url ? (
                      <div className="relative h-6 w-6 shrink-0 overflow-hidden rounded-full">
                        <Image src={c.author.avatar_url} alt="" fill className="object-cover" />
                      </div>
                    ) : (
                      <UserCircle size={22} className="shrink-0 text-muted-foreground" />
                    )}
                    <span className="flex min-w-0 items-center gap-1.5 truncate text-sm font-medium">
                      <span className="truncate">{c.author?.display_name ?? c.author?.username}</span>
                      {c.author?.role === "admin" && (
                        <span className="flex shrink-0 items-center gap-0.5 rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                          <ShieldCheck size={10} /> Admin
                        </span>
                      )}
                    </span>
                  </div>
                  <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                    Ch. {c.chapter?.chapter_number}
                  </span>
                </div>
                {text && (
                  <p className="mt-1 line-clamp-2 break-words text-sm text-muted-foreground">{text}</p>
                )}
                {mediaUrls.length > 0 && (
                  <div className="mt-2 flex gap-1.5">
                    {mediaUrls.slice(0, 3).map((url, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={i} src={url} alt="" className="h-10 w-10 rounded-md object-cover" />
                    ))}
                  </div>
                )}
              </Link>
            );
          })}
          {comments.length === 0 && (
            <p className="text-sm text-muted-foreground">Belum ada komentar. Jadilah yang pertama!</p>
          )}
        </div>
      </section>
    </div>
  );
}
