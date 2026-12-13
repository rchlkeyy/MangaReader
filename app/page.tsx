import { getMangaWithStats, getLatestChapters } from "@/services/manga-service";
import { getMangaLinks } from "@/actions/manga-links";
import { getAllChapterComments } from "@/actions/comments";
import { Hero } from "@/components/home/hero";
import { LatestChapters } from "@/components/home/latest-chapters";
import { CommentsPreview } from "@/components/home/comments-preview";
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
    <div className="theme-lime min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero manga={manga} latestChapter={chapters[0]} links={links} />
      <LatestChapters chapters={chapters} />
      <CommentsPreview comments={comments} />
    </div>
  );
}
