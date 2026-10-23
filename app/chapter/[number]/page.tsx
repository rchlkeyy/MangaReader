import { getChapterWithPages, getMangaWithStats } from "@/services/manga-service";
import { ReaderView } from "@/components/reader/reader-view";
import { ChapterLikeButton } from "@/components/reader/chapter-like-button";
import { CommentSection } from "@/components/comments/comment-section";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ number: string }>;
}): Promise<Metadata> {
  const { number } = await params;
  const manga = await getMangaWithStats();
  const name = manga.seo_title || manga.title;
  return {
    title: `Chapter ${number} - ${name}`,
    description: `Baca ${manga.title} chapter ${number} Bahasa Indonesia (Sub Indo) online gratis, tanpa iklan.`,
    alternates: { canonical: `/chapter/${number}` },
  };
}

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ number: string }>;
}) {
  const { number } = await params;
  const chapterNumber = parseFloat(number);
  const [chapter, manga] = await Promise.all([
    getChapterWithPages(chapterNumber),
    getMangaWithStats(),
  ]);

  return (
    <div>
      <ReaderView chapter={chapter} mangaId={manga.id} mangaTitle={manga.title} />
      <div className="mx-auto flex max-w-3xl justify-center px-4 pt-6">
        <ChapterLikeButton chapterId={chapter.id} />
      </div>
      <div className="mx-auto max-w-3xl px-4 py-10">
        <CommentSection chapterId={chapter.id} />
      </div>
    </div>
  );
}
