"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { saveReadingProgress, recordChapterView } from "@/actions/reading";

type FitMode = "width" | "original";
export type ReadingMode = "vertical" | "horizontal";

export function useReader(params: {
  mangaId: string;
  chapterId: string;
  totalPages: number;
  initialScroll?: number;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [fitMode, setFitMode] = useState<FitMode>("width");
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [uiHidden, setUiHidden] = useState(false);
  const [autoScroll, setAutoScroll] = useState(false);
  const [autoScrollSpeed, setAutoScrollSpeed] = useState(1); // 1 = normal, 0.5 = pelan, 3 = cepat
  const [readerWidth, setReaderWidth] = useState(800);
  const [readingMode, setReadingMode] = useState<ReadingMode>("vertical");
  const [currentPage, setCurrentPage] = useState(0);

  // record view once on mount
  useEffect(() => {
    recordChapterView(params.chapterId);
  }, [params.chapterId]);

  // scroll restoration (vertical mode, window-level scroll)
  useEffect(() => {
    if (params.initialScroll && readingMode === "vertical") {
      const target = params.initialScroll * (document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo({ top: target });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readingMode]);

  // progress bar + save position (throttled) — pakai window scroll, bukan container sendiri
  useEffect(() => {
    if (readingMode !== "vertical") return;
    let lastSave = 0;
    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? window.scrollY / scrollable : 0;
      setProgress(Math.min(1, Math.max(0, pct)));

      const now = Date.now();
      if (now - lastSave > 2000) {
        lastSave = now;
        saveReadingProgress(params.mangaId, params.chapterId, pct);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [params.mangaId, params.chapterId, readingMode]);

  // progress bar untuk mode horizontal, berdasarkan halaman aktif
  useEffect(() => {
    if (readingMode !== "horizontal" || params.totalPages === 0) return;
    const pct = (currentPage + 1) / params.totalPages;
    setProgress(pct);
    saveReadingProgress(params.mangaId, params.chapterId, pct);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, readingMode]);

  // auto scroll mode (vertical only) — kecepatan bisa diatur
  useEffect(() => {
    if (!autoScroll || readingMode !== "vertical") return;
    const interval = setInterval(() => {
      window.scrollBy({ top: autoScrollSpeed });
    }, 30);
    return () => clearInterval(interval);
  }, [autoScroll, autoScrollSpeed, readingMode]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  const nextPage = useCallback(() => {
    setCurrentPage((p) => Math.min(params.totalPages - 1, p + 1));
  }, [params.totalPages]);

  const prevPage = useCallback(() => {
    setCurrentPage((p) => Math.max(0, p - 1));
  }, []);

  return {
    containerRef,
    progress,
    fitMode,
    setFitMode,
    zoom,
    setZoom,
    isFullscreen,
    toggleFullscreen,
    uiHidden,
    setUiHidden,
    autoScroll,
    setAutoScroll,
    autoScrollSpeed,
    setAutoScrollSpeed,
    readerWidth,
    setReaderWidth,
    readingMode,
    setReadingMode,
    currentPage,
    setCurrentPage,
    nextPage,
    prevPage,
  };
}
