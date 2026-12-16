"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { saveReadingProgress, recordChapterView } from "@/actions/reading";
import { saveLocalHistory } from "@/lib/local-library";

type FitMode = "width" | "original";
export type ReadingMode = "vertical" | "horizontal";

export function useReader(params: {
  mangaId: string;
  chapterId: string;
  totalPages: number;
  initialScroll?: number;
  /** info untuk riwayat di browser (pengunjung belum login) */
  chapterNumber: number;
  mangaTitle: string;
  /** true = belum login, false = sudah login, null = belum diketahui */
  guest: boolean | null;
  /** false selama posisi terakhir belum selesai dicek: jangan menyimpan dulu, nanti menimpa progres lama dengan 0% */
  resumeChecked: boolean;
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

  // simpan progres: ke database kalau sudah login, ke browser kalau belum
  const paramsRef = useRef(params);
  paramsRef.current = params;
  const persist = useCallback((pct: number) => {
    const p = paramsRef.current;
    if (!p.resumeChecked) return;
    if (p.guest === true) {
      saveLocalHistory({
        mangaId: p.mangaId,
        chapterId: p.chapterId,
        chapterNumber: p.chapterNumber,
        mangaTitle: p.mangaTitle,
        progress: Math.min(1, Math.max(0, pct)),
      });
    } else if (p.guest === false) {
      saveReadingProgress(p.mangaId, p.chapterId, Math.min(1, Math.max(0, pct)));
    }
  }, []);

  // record view once on mount
  useEffect(() => {
    recordChapterView(params.chapterId);
  }, [params.chapterId]);

  // scroll restoration (vertical mode, window-level scroll)
  // (data posisi terakhir datang belakangan, jadi efek ini juga harus jalan saat initialScroll terisi;
  //  chapter yang sudah tamat (>= 98%) dibuka dari atas, bukan dari bagian paling bawah)
  useEffect(() => {
    if (params.initialScroll && params.initialScroll < 0.98 && readingMode === "vertical") {
      const target = params.initialScroll * (document.documentElement.scrollHeight - window.innerHeight);
      // "instant": halaman memakai scroll-behavior: smooth, dan animasinya akan memicu simpan progres 0% di tengah jalan
      window.scrollTo({ top: target, behavior: "instant" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readingMode, params.initialScroll]);

  // progress bar + save position — pakai window scroll, bukan container sendiri.
  // Simpan tiap 2 detik saat scroll, sekali lagi setelah scroll berhenti, dan saat tab ditutup/disembunyikan.
  useEffect(() => {
    if (readingMode !== "vertical") return;
    let lastSave = 0;
    let touched = false;
    let trailing: ReturnType<typeof setTimeout> | undefined;
    const currentPct = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      // dibatasi 0..1: tinggi halaman bisa berubah setelah gambar dimuat sehingga scrollY sempat melebihi batas
      return scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    };
    const onScroll = () => {
      touched = true;
      const pct = currentPct();
      setProgress(Math.min(1, Math.max(0, pct)));

      const now = Date.now();
      if (now - lastSave > 2000) {
        lastSave = now;
        persist(pct);
      }
      clearTimeout(trailing);
      trailing = setTimeout(() => {
        lastSave = Date.now();
        persist(currentPct());
      }, 700);
    };
    const flush = () => {
      if (touched) persist(currentPct());
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearTimeout(trailing);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [params.mangaId, params.chapterId, readingMode, persist]);

  // progress bar untuk mode horizontal, berdasarkan halaman aktif
  useEffect(() => {
    if (readingMode !== "horizontal" || params.totalPages === 0) return;
    const pct = (currentPage + 1) / params.totalPages;
    setProgress(pct);
    persist(pct);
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
