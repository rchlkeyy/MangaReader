import Image from "next/image";
import Link from "next/link";
import { getMangaWithStats, getLatestChapters } from "@/services/manga-service";
import { getComments } from "@/actions/comments";
import { Star, Eye, Bookmark, BookOpen, ArrowRight } from "lucide-react";
import { RatingWidget } from "@/components/manga/rating-widget";
import { BookmarkButton } from "@/components/manga/bookmark-button";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const manga = await getMangaWithStats();
  return {
    title: manga.title,
    description: manga.description ?? undefined,
    openGraph: {
      title: manga.title,
      description: manga.description ?? undefined,
      images: manga.banner_image_url ? [manga.banner_image_url] : undefined,
    },
  };
}

export default async function HomePage() {
  const manga = await getMangaWithStats();
  const chapters = await getLatestChapters(6);
  const { comments } = await getComments({ mangaId: manga.id, page: 1 });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ComicSeries",
    name: manga.title,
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
        {manga.banner_image_url && (
          <div className="absolute inset-0 -z-10">
            <Image src={manga.banner_image_url} alt="" fill priority className="object-cover opacity-25" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
          </div>
        )}

        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 md:flex-row md:items-end">
          {manga.cover_image_url && (
            <div className="relative mx-auto h-72 w-52 shrink-0 overflow-hidden rounded-lg shadow-2xl ring-1 ring-border animate-fade-in md:mx-0">
              <Image src={manga.cover_image_url} alt={manga.title} fill className="object-cover" />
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

            <div className="mt-6 flex flex-wrap items-center gap-6 text-sm">
              <span className="flex items-center gap-1.5">
                <Star size={16} className="fill-yellow-400 text-yellow-400" /> {manga.average_rating.toFixed(1)} ({manga.total_ratings})
              </span>
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Eye size={16} /> {manga.total_views.toLocaleString("id-ID")} views
              </span>
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Bookmark size={16} /> {manga.bookmark_count} bookmark
              </span>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {chapters[0] && (
                <Link
                  href={`/chapter/${chapters[0].chapter_number}`}
                  className="flex items-center gap-2 rounded-md bg-gradient-to-r from-primary to-accent px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
                >
                  <BookOpen size={16} /> Baca Chapter Terbaru
                </Link>
              )}
              <BookmarkButton mangaId={manga.id} />
            </div>

            <div className="mt-6">
              <RatingWidget mangaId={manga.id} averageRating={manga.average_rating} totalRatings={manga.total_ratings} />
            </div>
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
          <Link href="/chapters" className="flex items-center gap-1 text-sm text-primary">
            Semua Komentar <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {comments.slice(0, 4).map((c) => (
            <div key={c.id} className="glass rounded-lg p-4">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">{c.author?.display_name ?? c.author?.username}</span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{c.content}</p>
            </div>
          ))}
          {comments.length === 0 && (
            <p className="text-sm text-muted-foreground">Belum ada komentar. Jadilah yang pertama!</p>
          )}
        </div>
      </section>
    </div>
  );
}
