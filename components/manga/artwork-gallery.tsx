"use client";

import { useState } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import type { Artwork } from "@/types/database";

export function ArtworkGallery({ artworks }: { artworks: Artwork[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (artworks.length === 0) {
    return <p className="text-sm text-muted-foreground">Belum ada artwork yang diupload.</p>;
  }

  const active = activeIndex !== null ? artworks[activeIndex] : null;

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {artworks.map((art, i) => (
          <button
            key={art.id}
            onClick={() => setActiveIndex(i)}
            className="glass group relative overflow-hidden rounded-lg"
          >
            <div className="relative aspect-square">
              <Image
                src={art.image_url}
                alt={art.title ?? "Artwork"}
                fill
                className="object-cover transition group-hover:scale-105"
                sizes="(max-width: 640px) 50vw, 25vw"
              />
            </div>
            {art.title && (
              <p className="truncate p-2 text-left text-xs text-muted-foreground">{art.title}</p>
            )}
          </button>
        ))}
      </div>

      {active && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4"
          onClick={() => setActiveIndex(null)}
        >
          <button
            onClick={() => setActiveIndex(null)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X size={22} />
          </button>

          {activeIndex! > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((i) => (i !== null ? i - 1 : i));
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            >
              <ChevronLeft size={24} />
            </button>
          )}
          {activeIndex! < artworks.length - 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((i) => (i !== null ? i + 1 : i));
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            >
              <ChevronRight size={24} />
            </button>
          )}

          <div className="relative max-h-[75vh] w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="relative h-[75vh] w-full">
              <Image src={active.image_url} alt={active.title ?? "Artwork"} fill className="object-contain" unoptimized />
            </div>
          </div>
          {(active.title || active.description) && (
            <div className="mt-3 max-w-lg text-center" onClick={(e) => e.stopPropagation()}>
              {active.title && <p className="font-medium text-white">{active.title}</p>}
              {active.description && <p className="mt-1 text-sm text-white/70">{active.description}</p>}
            </div>
          )}
        </div>
      )}
    </>
  );
}
