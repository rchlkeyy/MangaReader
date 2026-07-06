"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { RatingWidget } from "@/components/manga/rating-widget";

export function RatingPopover({
  mangaId,
  averageRating,
  totalRatings,
}: {
  mangaId: string;
  averageRating: number;
  totalRatings: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted"
      >
        <Star size={15} className="fill-yellow-400 text-yellow-400" />
        {averageRating.toFixed(1)} ({totalRatings}) · Beri Rating
      </button>

      {open && (
        <div className="absolute left-0 top-full z-30 mt-2 animate-fade-in">
          <RatingWidget mangaId={mangaId} averageRating={averageRating} totalRatings={totalRatings} />
        </div>
      )}
    </div>
  );
}
