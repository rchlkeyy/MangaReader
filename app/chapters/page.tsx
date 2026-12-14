import { getAllChapters } from "@/services/manga-service";
import { ChapterListClient } from "@/components/manga/chapter-list-client";
import { Burst } from "@/components/ui/burst";
import { VfxField } from "@/components/vfx/vfx-field";

export const metadata = { title: "Daftar Chapter" };

export default async function ChaptersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const initialPage = Math.max(1, Number.parseInt(page ?? "1", 10) || 1);
  const chapters = await getAllChapters({ sort: "desc" });
  const total = chapters?.length ?? 0;

  return (
    <div className="theme-lime relative isolate min-h-screen overflow-hidden">
      <VfxField count={5} />
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="mb-10 flex items-center justify-between gap-6">
          <div className="min-w-0">
            <h1 className="font-display text-[clamp(2.75rem,9vw,5.5rem)] font-extrabold leading-[0.9] tracking-tight">
              Daftar
              <br />
              Chapter
            </h1>
            <p className="mt-3 max-w-xs text-sm font-semibold sm:text-base">
              Pilih tiketmu, lalu masuk ke ceritanya.
            </p>
          </div>
          <Burst tone="ink" seed={7} className="h-28 w-28 shrink-0 rotate-6 sm:h-40 sm:w-40">
            <span
              className={`block font-display font-extrabold leading-none ${
                total > 999 ? "text-xl sm:text-3xl" : "text-3xl sm:text-5xl"
              }`}
            >
              {total}
            </span>
            <span className="mt-0.5 block text-[8px] font-bold leading-none sm:text-[11px]">CHAPTER</span>
          </Burst>
        </div>
        <ChapterListClient initialChapters={chapters ?? []} initialPage={initialPage} />
      </div>
    </div>
  );
}
