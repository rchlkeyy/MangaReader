"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { rateManga, getMyRating, getRatingDistribution } from "@/actions/ratings";

export function RatingWidget({
  mangaId,
  averageRating,
  totalRatings,
}: {
  mangaId: string;
  averageRating: number;
  totalRatings: number;
}) {
  const [myRating, setMyRating] = useState<number | null>(null);
  const [hover, setHover] = useState(0);
  const [distribution, setDistribution] = useState<{ star: number; count: number }[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getMyRating(mangaId).then(setMyRating);
    getRatingDistribution(mangaId).then(setDistribution);
  }, [mangaId]);

  const handleRate = async (score: number) => {
    if (busy) return;
    setBusy(true);

    // optimistic: bintang & distribusi langsung berubah di layar
    const prevRating = myRating;
    const prevDistribution = distribution;
    setMyRating(score);
    setDistribution((prev) => {
      const next = prev.map((d) => ({ ...d }));
      const newStar = next.find((d) => d.star === score);
      if (newStar) newStar.count += 1;
      if (prevRating) {
        const oldStar = next.find((d) => d.star === prevRating);
        if (oldStar) oldStar.count = Math.max(0, oldStar.count - 1);
      }
      return next;
    });

    try {
      await rateManga(mangaId, score);
      setDistribution(await getRatingDistribution(mangaId));
    } catch (err) {
      setMyRating(prevRating);
      setDistribution(prevDistribution);
      alert(err instanceof Error ? err.message : "Gagal memberi rating");
    } finally {
      setBusy(false);
    }
  };

  const maxCount = Math.max(1, ...distribution.map((d) => d.count));

  return (
    <div className="glass max-w-md rounded-lg p-4">
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
            onClick={() => handleRate(star)}
            className="transition active:scale-95"
          >
            <Star
              size={22}
              className={
                star <= (hover || myRating || 0)
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-muted-foreground"
              }
            />
          </button>
        ))}
        <span className="ml-2 text-sm text-muted-foreground">
          {myRating ? `Ratingmu: ${myRating}` : "Beri rating"}
        </span>
      </div>

      <div className="mt-3 space-y-1">
        {distribution
          .slice()
          .reverse()
          .map((d) => (
            <div key={d.star} className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="w-3">{d.star}</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all"
                  style={{ width: `${(d.count / maxCount) * 100}%` }}
                />
              </div>
              <span className="w-6 text-right">{d.count}</span>
            </div>
          ))}
      </div>
    </div>
  );
}
