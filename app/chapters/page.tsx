import { getAllChapters } from "@/services/manga-service";
import { ChapterListClient } from "@/components/manga/chapter-list-client";

export const metadata = { title: "Daftar Chapter" };

export default async function ChaptersPage() {
  const chapters = await getAllChapters({ sort: "desc" });
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Daftar Chapter</h1>
      <ChapterListClient initialChapters={chapters ?? []} />
    </div>
  );
}
