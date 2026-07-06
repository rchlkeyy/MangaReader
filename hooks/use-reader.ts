"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { saveReadingProgress, recordChapterView } from "@/actions/reading";

type FitMode = "width" | "original";

export function useReader(params: {
  mangaId: string;
  chapterId: string;
  initialScroll?: number;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [fitMode, setFitMode] = useState<FitMode>("width");
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [uiHidden, setUiHidden] = useState(false);
  const [autoScroll, setAutoScroll] = useState(false);
  const [readerWidth, setReaderWidth] = useState(800);

  // record view once on mount
  useEffect(() => {
    recordChapterView(params.chapterId);
  }, [params.chapterId]);

  // scroll restoration
  useEffect(() => {
    if (params.initialScroll && containerRef.current) {
      const el = containerRef.current;
      const target = params.initialScroll * (el.scrollHeight - el.clientHeight);
      el.scrollTo({ top: target });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // progress bar + save position (throttled)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let lastSave = 0;
    const onScroll = () => {
      const pct = el.scrollTop / (el.scrollHeight - el.clientHeight || 1);
      setProgress(Math.min(1, Math.max(0, pct)));

      const now = Date.now();
      if (now - lastSave > 2000) {
        lastSave = now;
        saveReadingProgress(params.mangaId, params.chapterId, pct);
      }
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [params.mangaId, params.chapterId]);

  // auto scroll mode
  useEffect(() => {
    if (!autoScroll) return;
    const el = containerRef.current;
    if (!el) return;
    const interval = setInterval(() => {
      el.scrollBy({ top: 1 });
    }, 30);
    return () => clearInterval(interval);
  }, [autoScroll]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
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
    readerWidth,
    setReaderWidth,
  };
}
