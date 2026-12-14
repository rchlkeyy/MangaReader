"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useReader } from "@/hooks/use-reader";
import { getContinueReading } from "@/actions/reading";
import { useAuthUser } from "@/hooks/use-auth-user";
import { getLocalHistoryFor } from "@/lib/local-library";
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

  const auth = useAuthUser();
  const [resumeChecked, setResumeChecked] = useState(false);

  // lanjut dari posisi terakhir: dari database (sudah login) atau dari browser (belum login)
  useEffect(() => {
    if (!auth.ready) return;
    setResumeChecked(false);
    setInitialScroll(undefined);
    if (auth.userId) {
      getContinueReading(mangaId)
        .then((h) => {
          if (h && h.chapter_id === chapter.id) setInitialScroll(h.scroll_position);
          setResumeChecked(true);
        })
        .catch(() => setResumeChecked(true));
    } else {
      const h = getLocalHistoryFor(mangaId);
      if (h && h.chapterId === chapter.id) setInitialScroll(h.progress);
      setResumeChecked(true);
    }
  }, [mangaId, chapter.id, auth.ready, auth.userId]);

  const reader = useReader({
    mangaId,
    chapterId: chapter.id,
    totalPages: chapter.pages.length,
    initialScroll,
    chapterNumber: chapter.chapter_number,
    mangaTitle,
    guest: auth.ready ? !auth.userId : null,
    resumeChecked,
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

  const iconBtn =
    "grid h-9 w-9 place-items-center rounded-md text-white transition hover:bg-lime hover:text-black";

  return (
    <div ref={reader.containerRef} className="relative bg-jet">
      {/* progress bar */}
      <div className="fixed left-0 top-0 z-[70] h-1.5 w-full bg-white/10">
        <div className="h-full bg-lime transition-all" style={{ width: `${reader.progress * 100}%` }} />
      </div>

      {/* top controls */}
      {!reader.uiHidden && (
        <div className="sticky top-0 z-40 border-b-[3px] border-lime bg-jet/95 text-white backdrop-blur">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3 py-2">
            <Link
              href="/chapters"
              className="flex h-9 shrink-0 items-center gap-1.5 rounded-md px-2 text-sm font-bold transition hover:bg-lime hover:text-black"
            >
              <List size={17} /> <span className="hidden sm:inline">Daftar Chapter</span>
            </Link>

            <div className="order-last min-w-0 basis-full text-center sm:order-none sm:basis-auto sm:flex-1">
              <p className="truncate text-[11px] font-medium text-white/60">{mangaTitle}</p>
              <p className="font-display text-base font-extrabold leading-tight text-lime">
                Chapter {chapter.chapter_number}
                {chapter.title ? <span className="font-medium text-white/70"> · {chapter.title}</span> : null}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-0.5">
              <button
                className={iconBtn}
                onClick={() => reader.setReadingMode((m) => (m === "vertical" ? "horizontal" : "vertical"))}
                title="Ganti mode baca"
                aria-label="Ganti mode baca"
              >
                {reader.readingMode === "vertical" ? <Rows3 size={18} /> : <Columns3 size={18} />}
              </button>
              <button className={iconBtn} onClick={() => reader.setZoom((z) => Math.max(0.5, z - 0.1))} title="Zoom out" aria-label="Zoom out">
                <ZoomOut size={18} />
              </button>
              <button className={iconBtn} onClick={() => reader.setZoom((z) => Math.min(2, z + 0.1))} title="Zoom in" aria-label="Zoom in">
                <ZoomIn size={18} />
              </button>
              {reader.readingMode === "vertical" && (
                <>
                  <button
                    className={cn(iconBtn, reader.autoScroll && "bg-lime text-black")}
                    onClick={() => reader.setAutoScroll((v) => !v)}
                    title="Auto scroll"
                    aria-label="Auto scroll"
                  >
                    {reader.autoScroll ? <PauseCircle size={18} /> : <PlayCircle size={18} />}
                  </button>
                  <div className="relative">
                    <button
                      className={iconBtn}
                      onClick={() => setShowSpeedMenu((v) => !v)}
                      title="Kecepatan auto scroll"
                      aria-label="Kecepatan auto scroll"
                    >
                      <Gauge size={18} />
                    </button>
                    {showSpeedMenu && (
                      <div className="absolute right-0 top-10 z-20 w-32 border-[3px] border-lime bg-jet p-2 shadow-sticker-lime">
                        <p className="mb-1 text-[10px] font-bold text-white/60">Kecepatan</p>
                        {[0.5, 1, 2, 3].map((sp) => (
                          <button
                            key={sp}
                            onClick={() => {
                              reader.setAutoScrollSpeed(sp);
                              setShowSpeedMenu(false);
                            }}
                            className={cn(
                              "block w-full px-2 py-1 text-left text-sm font-bold hover:bg-lime hover:text-black",
                              reader.autoScrollSpeed === sp && "text-lime"
                            )}
                          >
                            {sp}x
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
              <button className={iconBtn} onClick={reader.toggleFullscreen} title="Fullscreen" aria-label="Fullscreen">
                {reader.isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
              </button>
              <BookmarkButton chapterId={chapter.id} chapterNumber={chapter.chapter_number} title={chapter.title} compact />
              <button
                className={iconBtn}
                onClick={() => reader.setUiHidden(true)}
                title="Sembunyikan UI (tekan H untuk tampilkan lagi)"
                aria-label="Sembunyikan UI"
              >
                <EyeOff size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {reader.autoScroll && (
        <button
          onClick={() => reader.setAutoScroll(false)}
          className="fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 border-[3px] border-jet bg-white px-5 py-2.5 text-sm font-bold text-black shadow-sticker-lime"
        >
          <PauseCircle size={18} /> Stop Auto Scroll
        </button>
      )}

      {reader.uiHidden && (
        <button
          onClick={() => reader.setUiHidden(false)}
          className="fixed right-4 top-5 z-[60] flex items-center gap-1.5 border-[3px] border-jet bg-lime px-3 py-2 text-xs font-bold text-black shadow-sticker-white"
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
            <ChevronLeft size={36} className="rounded-full bg-lime p-1 text-black opacity-0 transition group-hover:opacity-100" />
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
            <ChevronRight size={36} className="rounded-full bg-lime p-1 text-black opacity-0 transition group-hover:opacity-100" />
          </div>
          <span className="absolute bottom-2 left-1/2 -translate-x-1/2 border-2 border-jet bg-lime px-3 py-0.5 text-xs font-bold text-black">
            {reader.currentPage + 1} / {chapter.pages.length}
          </span>
        </div>
      )}

      {/* bottom nav */}
      {!reader.uiHidden && (
        <div className="mx-auto max-w-3xl px-3 pb-8 pt-4">
          <p className="mb-3 text-center text-xs font-semibold text-white/50">
            Chapter {chapter.chapter_number} selesai
          </p>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            {chapter.prevChapterNumber !== null ? (
              <Link
                href={`/chapter/${chapter.prevChapterNumber}`}
                className="flex items-center justify-center gap-1.5 border-[3px] border-white/80 px-3 py-3 text-sm font-bold text-white transition hover:border-lime hover:text-lime sm:px-4"
              >
                <ChevronLeft size={18} /> <span className="hidden xs:inline">Sebelumnya</span>
              </Link>
            ) : (
              <span className="flex items-center justify-center gap-1.5 border-[3px] border-white/15 px-3 py-3 text-sm font-bold text-white/30 sm:px-4">
                <ChevronLeft size={18} /> <span className="hidden xs:inline">Sebelumnya</span>
              </span>
            )}
            <Link href="/chapters" className="px-2 text-center text-sm font-semibold text-white/70 hover:text-lime">
              Semua Chapter
            </Link>
            {chapter.nextChapterNumber !== null ? (
              <Link
                href={`/chapter/${chapter.nextChapterNumber}`}
                className="flex items-center justify-center gap-1.5 border-[3px] border-jet bg-lime px-3 py-3 font-display text-base font-extrabold text-black shadow-sticker-white transition hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none sm:px-4"
              >
                <span className="hidden xs:inline">Selanjutnya</span> <ChevronRight size={18} />
              </Link>
            ) : (
              <span className="flex items-center justify-center gap-1.5 border-[3px] border-white/15 px-3 py-3 text-sm font-bold text-white/30 sm:px-4">
                <span className="hidden xs:inline">Selanjutnya</span> <ChevronRight size={18} />
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
