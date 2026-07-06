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

  useEffect(() => {
    getContinueReading(mangaId).then((h) => {
      if (h && h.chapter_id === chapter.id) setInitialScroll(h.scroll_position);
    });
  }, [mangaId, chapter.id]);

  const reader = useReader({ mangaId, chapterId: chapter.id, initialScroll });

  // keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" && chapter.nextChapterNumber) {
        router.push(`/chapter/${chapter.nextChapterNumber}`);
      } else if (e.key === "ArrowLeft" && chapter.prevChapterNumber) {
        router.push(`/chapter/${chapter.prevChapterNumber}`);
      } else if (e.key === "f") {
        reader.toggleFullscreen();
      } else if (e.key === "h") {
        reader.setUiHidden((v) => !v);
      } else if (e.key === "+" || e.key === "=") {
        reader.setZoom((z) => Math.min(2, z + 0.1));
      } else if (e.key === "-") {
        reader.setZoom((z) => Math.max(0.5, z - 0.1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter.nextChapterNumber, chapter.prevChapterNumber]);

  return (
    <div className="relative">
      {/* progress bar */}
      <div className="fixed top-0 left-0 z-50 h-1 w-full bg-muted">
        <div
          className="h-full bg-gradient-to-r from-primary to-accent transition-all"
          style={{ width: `${reader.progress * 100}%` }}
        />
      </div>

      {/* top controls */}
      {!reader.uiHidden && (
        <div className="glass sticky top-1 z-40 mx-auto flex max-w-3xl items-center justify-between rounded-lg px-4 py-2.5">
          <Link href="/chapters" className="flex items-center gap-1.5 text-sm">
            <List size={16} /> Daftar Chapter
          </Link>
          <span className="text-sm font-medium">
            {mangaTitle} — Ch. {chapter.chapter_number}
          </span>
          <div className="flex items-center gap-2">
            <button onClick={() => reader.setZoom((z) => Math.max(0.5, z - 0.1))} title="Zoom out">
              <ZoomOut size={17} />
            </button>
            <button onClick={() => reader.setZoom((z) => Math.min(2, z + 0.1))} title="Zoom in">
              <ZoomIn size={17} />
            </button>
            <button onClick={() => reader.setAutoScroll((v) => !v)} title="Auto scroll">
              {reader.autoScroll ? <PauseCircle size={17} /> : <PlayCircle size={17} />}
            </button>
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

      {reader.uiHidden && (
        <button
          onClick={() => reader.setUiHidden(false)}
          className="fixed right-4 top-4 z-[60] flex items-center gap-1.5 rounded-full bg-card px-3 py-2 text-xs font-medium shadow-lg ring-1 ring-border"
        >
          <Eye size={16} /> Tampilkan UI
        </button>
      )}

      {/* reader strip */}
      <div
        ref={reader.containerRef}
        className="mx-auto flex max-h-screen flex-col items-center gap-1 overflow-y-auto py-4"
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

      {/* bottom nav */}
      {!reader.uiHidden && (
        <div className="glass mx-auto mb-6 flex max-w-3xl items-center justify-between rounded-lg px-4 py-3">
          <button
            disabled={!chapter.prevChapterNumber}
            onClick={() => chapter.prevChapterNumber && router.push(`/chapter/${chapter.prevChapterNumber}`)}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-4 py-2 text-sm",
              chapter.prevChapterNumber ? "bg-muted hover:opacity-80" : "opacity-40"
            )}
          >
            <ChevronLeft size={16} /> Sebelumnya
          </button>
          <Link href="/chapters" className="text-sm text-muted-foreground">
            Semua Chapter
          </Link>
          <button
            disabled={!chapter.nextChapterNumber}
            onClick={() => chapter.nextChapterNumber && router.push(`/chapter/${chapter.nextChapterNumber}`)}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-4 py-2 text-sm",
              chapter.nextChapterNumber
                ? "bg-gradient-to-r from-primary to-accent text-white hover:opacity-90"
                : "opacity-40"
            )}
          >
            Selanjutnya <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
