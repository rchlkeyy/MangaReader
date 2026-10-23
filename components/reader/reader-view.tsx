"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useReader } from "@/hooks/use-reader";
import { getContinueReading } from "@/actions/reading";
import {
  ChevronLeft,
  ChevronRight,
  List,
  Maximize,
  Minimize,
  ZoomIn,
  ZoomOut,
  EyeOff,
  Eye,
  PlayCircle,
  PauseCircle,
  Rows3,
  Columns3,
  Gauge,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { BookmarkButton } from "@/components/manga/bookmark-button";

interface PageData {
  id: string;
  page_number: number;
  image_url: string;
  width: number | null;
  height: number | null;
}

interface ChapterData {
  id: string;
  chapter_number: number;
  title: string | null;
  pages: PageData[];
  nextChapterNumber: number | null;
  prevChapterNumber: number | null;
}

export function ReaderView({
  chapter,
  mangaId,
  mangaTitle,
}: {
  chapter: ChapterData;
  mangaId: string;
  mangaTitle: string;
}) {
  const router = useRouter();
  const [initialScroll, setInitialScroll] = useState<number | undefined>(undefined);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);

  useEffect(() => {
    getContinueReading(mangaId).then((h) => {
      if (h && h.chapter_id === chapter.id) setInitialScroll(h.scroll_position);
    });
  }, [mangaId, chapter.id]);

  const reader = useReader({
    mangaId,
    chapterId: chapter.id,
    totalPages: chapter.pages.length,
    initialScroll,
  });

  const goNextChapter = () => { if (chapter.nextChapterNumber !== null) router.push(`/chapter/${chapter.nextChapterNumber}`); };
  const goPrevChapter = () => { if (chapter.prevChapterNumber !== null) router.push(`/chapter/${chapter.prevChapterNumber}`); };

  // keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (reader.readingMode === "horizontal") {
        if (e.key === "ArrowRight") {
          if (reader.currentPage >= chapter.pages.length - 1) goNextChapter();
          else reader.nextPage();
        } else if (e.key === "ArrowLeft") {
          if (reader.currentPage <= 0) goPrevChapter();
          else reader.prevPage();
        }
      } else {
        if (e.key === "ArrowRight" && chapter.nextChapterNumber !== null) goNextChapter();
        else if (e.key === "ArrowLeft" && chapter.prevChapterNumber !== null) goPrevChapter();
      }
      if (e.key === "f") reader.toggleFullscreen();
      else if (e.key === "h") reader.setUiHidden((v) => !v);
      else if (e.key === "+" || e.key === "=") reader.setZoom((z) => Math.min(2, z + 0.1));
      else if (e.key === "-") reader.setZoom((z) => Math.max(0.5, z - 0.1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter.nextChapterNumber, chapter.prevChapterNumber, reader.readingMode, reader.currentPage]);

  const currentImage = chapter.pages[reader.currentPage];

  return (
    <div ref={reader.containerRef} className="relative">
      {/* progress bar */}
      <div className="fixed top-0 left-0 z-50 h-1 w-full bg-muted">
        <div
          className="h-full bg-gradient-to-r from-primary to-accent transition-all"
          style={{ width: `${reader.progress * 100}%` }}
        />
      </div>

      {/* top controls */}
      {!reader.uiHidden && (
        <div className="glass sticky top-1 z-40 mx-2 flex max-w-3xl flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2.5 sm:mx-auto">
          <Link href="/chapters" className="flex items-center gap-1.5 text-sm shrink-0">
            <List size={16} /> <span className="hidden sm:inline">Daftar Chapter</span>
          </Link>
          <span className="order-last w-full text-center text-xs text-muted-foreground sm:order-none sm:w-auto sm:text-sm sm:font-medium sm:text-foreground">
            {mangaTitle} — Ch. {chapter.chapter_number}
          </span>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => reader.setReadingMode((m) => (m === "vertical" ? "horizontal" : "vertical"))}
              title="Ganti mode baca"
            >
              {reader.readingMode === "vertical" ? <Rows3 size={17} /> : <Columns3 size={17} />}
            </button>
            <button onClick={() => reader.setZoom((z) => Math.max(0.5, z - 0.1))} title="Zoom out">
              <ZoomOut size={17} />
            </button>
            <button onClick={() => reader.setZoom((z) => Math.min(2, z + 0.1))} title="Zoom in">
              <ZoomIn size={17} />
            </button>
            {reader.readingMode === "vertical" && (
              <>
                <button onClick={() => reader.setAutoScroll((v) => !v)} title="Auto scroll">
                  {reader.autoScroll ? <PauseCircle size={17} /> : <PlayCircle size={17} />}
                </button>
                <div className="relative">
                  <button onClick={() => setShowSpeedMenu((v) => !v)} title="Kecepatan auto scroll">
                    <Gauge size={17} />
                  </button>
                  {showSpeedMenu && (
                    <div className="glass absolute right-0 top-6 z-20 w-32 rounded-lg p-2">
                      <p className="mb-1 text-[10px] text-muted-foreground">Kecepatan</p>
                      {[0.5, 1, 2, 3].map((s) => (
                        <button
                          key={s}
                          onClick={() => {
                            reader.setAutoScrollSpeed(s);
                            setShowSpeedMenu(false);
                          }}
                          className={cn(
                            "block w-full rounded px-2 py-1 text-left text-xs hover:bg-muted",
                            reader.autoScrollSpeed === s && "text-primary"
                          )}
                        >
                          {s}x
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
            <button onClick={reader.toggleFullscreen} title="Fullscreen">
              {reader.isFullscreen ? <Minimize size={17} /> : <Maximize size={17} />}
            </button>
            <BookmarkButton chapterId={chapter.id} compact />
            <button onClick={() => reader.setUiHidden(true)} title="Sembunyikan UI (tekan H untuk tampilkan lagi)">
              <EyeOff size={17} />
            </button>
          </div>
        </div>
      )}

      {reader.autoScroll && (
        <button
          onClick={() => reader.setAutoScroll(false)}
          className="fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-full bg-red-500 px-5 py-2.5 text-sm font-medium text-white shadow-xl"
        >
          <PauseCircle size={18} /> Stop Auto Scroll
        </button>
      )}

      {reader.uiHidden && (
        <button
          onClick={() => reader.setUiHidden(false)}
          className="fixed right-4 top-4 z-[60] flex items-center gap-1.5 rounded-full bg-card px-3 py-2 text-xs font-medium shadow-lg ring-1 ring-border"
        >
          <Eye size={16} /> Tampilkan UI
        </button>
      )}

      {/* reader area */}
      {reader.readingMode === "vertical" ? (
        <div
          className="mx-auto flex flex-col items-center gap-1 py-4"
          style={{ maxWidth: `${800 * reader.zoom}px` }}
        >
          {chapter.pages.map((page, idx) => (
            <div key={page.id} className="w-full">
              <Image
                src={page.image_url}
                alt={`Halaman ${page.page_number}`}
                width={page.width ?? 800}
                height={page.height ?? 1200}
                loading={idx < 2 ? "eager" : "lazy"}
                priority={idx < 2}
                unoptimized
                className="w-full"
                sizes="(max-width: 800px) 100vw, 800px"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = "/placeholder-page-error.svg";
                }}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="relative mx-auto flex h-[75vh] max-w-3xl items-center justify-center py-4">
          <div
            role="button"
            onClick={() => (reader.currentPage <= 0 ? goPrevChapter() : reader.prevPage())}
            className="group absolute left-0 top-0 z-10 flex h-full w-1/2 cursor-pointer items-center justify-start pl-2"
            title="Klik untuk halaman sebelumnya"
          >
            <ChevronLeft size={32} className="rounded-full bg-black/50 p-1 text-white opacity-0 transition group-hover:opacity-100" />
          </div>
          {currentImage && (
            <div className="relative h-full w-full">
              <Image
                src={currentImage.image_url}
                alt={`Halaman ${currentImage.page_number}`}
                fill
                priority
                unoptimized
                className="object-contain"
                style={{ transform: `scale(${reader.zoom})` }}
              />
            </div>
          )}
          <div
            role="button"
            onClick={() => (reader.currentPage >= chapter.pages.length - 1 ? goNextChapter() : reader.nextPage())}
            className="group absolute right-0 top-0 z-10 flex h-full w-1/2 cursor-pointer items-center justify-end pr-2"
            title="Klik untuk halaman berikutnya"
          >
            <ChevronRight size={32} className="rounded-full bg-black/50 p-1 text-white opacity-0 transition group-hover:opacity-100" />
          </div>
          <span className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-xs text-white">
            {reader.currentPage + 1} / {chapter.pages.length}
          </span>
        </div>
      )}

      {/* bottom nav */}
      {!reader.uiHidden && (
        <div className="glass mx-2 mb-6 flex max-w-3xl flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-3 sm:mx-auto">
          {chapter.prevChapterNumber !== null ? (
            <Link
              href={`/chapter/${chapter.prevChapterNumber}`}
              className="flex items-center gap-1.5 rounded-md bg-muted px-3 py-2 text-sm hover:opacity-80 sm:px-4"
            >
              <ChevronLeft size={16} /> <span className="hidden xs:inline">Sebelumnya</span>
            </Link>
          ) : (
            <span className="flex items-center gap-1.5 rounded-md px-3 py-2 text-sm opacity-40 sm:px-4">
              <ChevronLeft size={16} /> <span className="hidden xs:inline">Sebelumnya</span>
            </span>
          )}
          <Link href="/chapters" className="text-sm text-muted-foreground">
            Semua Chapter
          </Link>
          {chapter.nextChapterNumber !== null ? (
            <Link
              href={`/chapter/${chapter.nextChapterNumber}`}
              className="flex items-center gap-1.5 rounded-md bg-gradient-to-r from-primary to-accent px-3 py-2 text-sm text-black hover:opacity-90 sm:px-4"
            >
              <span className="hidden xs:inline">Selanjutnya</span> <ChevronRight size={16} />
            </Link>
          ) : (
            <span className="flex items-center gap-1.5 rounded-md px-3 py-2 text-sm opacity-40 sm:px-4">
              <span className="hidden xs:inline">Selanjutnya</span> <ChevronRight size={16} />
            </span>
          )}
        </div>
      )}
    </div>
  );
}
