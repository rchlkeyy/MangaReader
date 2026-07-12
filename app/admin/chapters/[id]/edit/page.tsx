import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { ChapterPagesManager } from "@/components/admin/chapter-pages-manager";

export default async function EditChapterPagesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: chapter } = await supabase.from("chapters").select("*").eq("id", id).single();
  if (!chapter) notFound();

  const { data: pages } = await supabase
    .from("pages")
    .select("*")
    .eq("chapter_id", id)
    .order("page_number", { ascending: true });

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">
        Kelola Halaman — Chapter {chapter.chapter_number} {chapter.title}
      </h1>
      <ChapterPagesManager
        chapterId={id}
        mangaId={chapter.manga_id}
        chapterNumber={Number(chapter.chapter_number)}
        initialPages={pages ?? []}
      />
    </div>
  );
}
