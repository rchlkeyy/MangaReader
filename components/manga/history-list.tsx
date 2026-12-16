import Link from "next/link";
import { Clock } from "lucide-react";
import { Vinyl } from "@/components/ui/vinyl";
import { cn } from "@/lib/utils/cn";

export type HistoryItem = {
  id: string;
  chapterNumber: number | string;
  mangaTitle: string;
  /** 0..1 */
  progress: number;
  timeAgo: string;
};

/** Selalu 0..1, apa pun isinya (data lama bisa >1 atau bukan angka). */
const clamp01 = (n: number) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);

// tinggi gelombang tetap (bukan acak) supaya server & client selalu sama
const WAVE = [30, 55, 40, 75, 60, 90, 45, 70, 35, 80, 55, 95, 65, 40, 85, 50, 72, 38, 66, 88, 48, 60, 78, 42, 58, 92, 52, 36, 70, 46, 82, 54];

/** Progres baca digambarkan seperti gelombang suara: bagian yang sudah "diputar" menyala. */
function Waveform({ progress }: { progress: number }) {
  const lit = Math.round(clamp01(progress) * WAVE.length);
  return (
    <span aria-hidden="true" className="flex h-6 min-w-0 flex-1 items-end gap-[2px]">
      {WAVE.map((h, i) => (
        <span
          key={i}
          className={cn("flex-1 rounded-[1px]", i < lit ? "bg-ink" : "bg-ink/20")}
          style={{ height: `${h}%` }}
        />
      ))}
    </span>
  );
}

export function HistoryList({ items }: { items: HistoryItem[] }) {
  if (items.length === 0) {
    return <p className="sticker p-5 text-sm font-semibold">Belum ada riwayat baca. Yuk mulai baca chapter pertamamu!</p>;
  }

  return (
    <div className="space-y-4">
      {items.map((h, i) => {
        const progress = clamp01(h.progress);
        const pct = Math.round(progress * 100);
        return (
          <Link
            key={h.id}
            href={`/chapter/${h.chapterNumber}`}
            className="vinyl-card sticker sticker-press flex items-center gap-4 p-3.5 sm:gap-5 sm:p-4"
          >
            <Vinyl size="sm" playing={i === 0} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-bold text-ink/60">{h.mangaTitle}</span>
              <span className="block font-display text-lg font-extrabold leading-tight">
                Chapter {h.chapterNumber}
              </span>
              <span className="mt-2 flex items-center gap-3">
                <Waveform progress={progress} />
                <span className="shrink-0 text-xs font-bold">{pct}% terbaca</span>
              </span>
              <span className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-ink/60 sm:hidden">
                <Clock size={12} /> {h.timeAgo}
              </span>
            </span>
            <span className="hidden shrink-0 items-center gap-1 text-xs font-semibold text-ink/60 sm:flex">
              <Clock size={13} /> {h.timeAgo}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
