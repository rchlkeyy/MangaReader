"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { X, ChevronLeft, ChevronRight, Shuffle } from "lucide-react";
import type { Artwork } from "@/types/database";
import { cn } from "@/lib/utils/cn";

// kemiringan tetap per posisi (bukan acak) supaya server & client selalu sama
const TILTS = [-2, 1.4, -0.8, 2, -1.6, 0.9];
const TAPES = [
  "bg-white/80 -rotate-3",
  "bg-paper/90 rotate-2 [background-image:repeating-linear-gradient(45deg,rgb(var(--ink)/0.18)_0_4px,transparent_4px_9px)]",
  "bg-jet/85 dark:bg-lime/90 rotate-3",
  "bg-paper/90 -rotate-2 [background-image:repeating-linear-gradient(-45deg,rgb(var(--ink)/0.18)_0_4px,transparent_4px_9px)]",
];

export function ArtworkGallery({ artworks }: { artworks: Artwork[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);
  const total = artworks.length;

  const go = useCallback(
    (dir: 1 | -1) => setActiveIndex((i) => (i === null ? i : Math.min(total - 1, Math.max(0, i + dir)))),
    [total]
  );

  const openRandom = () => {
    if (total === 0) return;
    setActiveIndex((cur) => {
      if (total === 1) return 0;
      let n = Math.floor(Math.random() * total);
      if (n === cur) n = (n + 1) % total;
      return n;
    });
  };

  // keyboard + kunci scroll halaman saat lightbox terbuka
  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
    // hanya saat lightbox dibuka / ditutup
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex === null]);

  if (total === 0) {
    return (
      <p className="sticker p-5 text-sm font-semibold">
        Belum ada artwork yang diupload. Nanti diisi yang bagus-bagus ya ✦
      </p>
    );
  }

  const active = activeIndex !== null ? artworks[activeIndex] : null;

  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-3">
        <p className="text-sm font-bold">Ketuk gambar untuk memperbesar</p>
        <button
          onClick={openRandom}
          className="sticker sticker-press inline-flex shrink-0 items-center gap-2 px-4 py-2 font-display text-sm font-bold"
        >
          <Shuffle size={16} /> Acak!
        </button>
      </div>

      <div className="columns-2 gap-3 sm:columns-3 sm:gap-5 lg:columns-4">
        {artworks.map((art, i) => (
          <button
            key={art.id}
            onClick={() => setActiveIndex(i)}
            aria-label={`Buka artwork ${art.title ?? i + 1}`}
            style={{ "--tilt": `${TILTS[i % TILTS.length]}deg` } as React.CSSProperties}
            className={cn(
              "sticker group relative mb-4 block w-full break-inside-avoid p-1.5 pb-0 text-left sm:mb-6 sm:p-2 sm:pb-0",
              "rotate-[var(--tilt)] transition duration-200 active:scale-[0.97]",
              "md:hover:z-10 md:hover:-translate-y-1.5 md:hover:rotate-0 md:hover:shadow-sticker-lg"
            )}
          >
            {/* selotip */}
            <span
              aria-hidden="true"
              className={cn(
                "absolute -top-2.5 left-1/2 z-10 h-5 w-14 -translate-x-1/2 border border-ink/20 sm:h-6 sm:w-16",
                TAPES[i % TAPES.length]
              )}
            />
            <div className="relative overflow-hidden bg-lime-pale">
              <Image
                src={art.image_url}
                alt={art.title ?? `Artwork ${i + 1}`}
                width={0}
                height={0}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="h-auto min-h-24 w-full"
                style={{ width: "100%", height: "auto" }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 py-2 sm:py-2.5">
              <p className="min-w-0 truncate font-display text-xs font-bold sm:text-sm">
                {art.title ?? "Tanpa judul"}
              </p>
              <span className="shrink-0 text-[10px] font-bold text-ink/50">
                No.{String(i + 1).padStart(2, "0")}
              </span>
            </div>
          </button>
        ))}
      </div>

      {active && activeIndex !== null && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.title ?? "Artwork"}
          className="fixed inset-0 z-[80] flex h-[100dvh] flex-col bg-jet/95 text-white backdrop-blur-sm animate-fade-in"
          onClick={() => setActiveIndex(null)}
          onTouchStart={(e) => {
            touchX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            const start = touchX.current;
            const end = e.changedTouches[0]?.clientX;
            touchX.current = null;
            if (start === null || end === undefined) return;
            const dx = end - start;
            if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
          }}
        >
          {/* bar atas */}
          <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-[max(env(safe-area-inset-top),0.75rem)]" onClick={(e) => e.stopPropagation()}>
            <span className="border-2 border-lime bg-jet px-3 py-1 font-display text-sm font-extrabold text-lime">
              {activeIndex + 1} / {total}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={openRandom}
                className="inline-flex h-10 items-center gap-1.5 border-2 border-white/70 px-3 text-sm font-bold transition hover:border-lime hover:text-lime"
                aria-label="Artwork acak"
              >
                <Shuffle size={16} /> <span className="hidden xs:inline">Acak</span>
              </button>
              <button
                ref={closeRef}
                onClick={() => setActiveIndex(null)}
                className="grid h-10 w-10 place-items-center border-[3px] border-jet bg-lime text-black shadow-sticker-white"
                aria-label="Tutup"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* gambar */}
          <div key={active.id} className="relative mx-auto min-h-0 w-full max-w-4xl flex-1 px-3 animate-pop-in">
            <Image
              src={active.image_url}
              alt={active.title ?? "Artwork"}
              fill
              unoptimized
              sizes="100vw"
              className="object-contain p-1"
            />
          </div>

          {/* keterangan + navigasi */}
          <div className="mx-auto w-full max-w-4xl px-4 pb-[max(env(safe-area-inset-bottom),1rem)] pt-3" onClick={(e) => e.stopPropagation()}>
            {(active.title || active.description) && (
              <div className="mb-3 text-center">
                {active.title && <p className="font-display text-base font-extrabold text-lime">{active.title}</p>}
                {active.description && <p className="mx-auto mt-0.5 max-w-xl text-sm text-white/70">{active.description}</p>}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => go(-1)}
                disabled={activeIndex === 0}
                className="flex h-12 items-center justify-center gap-1.5 border-[3px] border-white/80 font-bold transition enabled:hover:border-lime enabled:hover:text-lime disabled:opacity-25"
                aria-label="Artwork sebelumnya"
              >
                <ChevronLeft size={20} /> Sebelumnya
              </button>
              <button
                onClick={() => go(1)}
                disabled={activeIndex === total - 1}
                className="flex h-12 items-center justify-center gap-1.5 border-[3px] border-jet bg-lime font-display font-extrabold text-black shadow-sticker-white transition enabled:active:translate-x-0.5 enabled:active:translate-y-0.5 enabled:active:shadow-none disabled:opacity-25 disabled:shadow-none"
                aria-label="Artwork berikutnya"
              >
                Berikutnya <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
