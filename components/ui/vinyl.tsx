import { cn } from "@/lib/utils/cn";

/**
 * Piringan hitam dekoratif. Berputar saat induknya (.vinyl-card) di-hover;
 * `playing` = selalu berputar. Gaya animasinya ada di globals.css.
 */
export function Vinyl({
  number,
  playing = false,
  size = "md",
  className,
}: {
  /** kalau diisi, tampil sebagai stiker di pojok (tidak ikut berputar) */
  number?: number | string;
  playing?: boolean;
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative block shrink-0",
        size === "md" ? "h-[5.5rem] w-[5.5rem] sm:h-24 sm:w-24" : "h-14 w-14 sm:h-16 sm:w-16",
        className
      )}
    >
      <span className="relative block h-full w-full overflow-hidden rounded-full">
        <span
          className={cn(
            "vinyl-disc vinyl-spin absolute inset-0 rounded-full",
            size === "md" ? "border-[3px]" : "border-2",
            playing ? "is-playing border-lime" : "border-ink"
          )}
        >
          <span className="absolute left-1/2 top-1/2 grid h-[44%] w-[44%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-jet bg-lime">
            <span className="h-[18%] w-[18%] rounded-full border border-jet bg-paper" />
          </span>
        </span>
        {/* kilau cahaya yang diam (tidak ikut berputar) */}
        <span className="pointer-events-none absolute inset-0 rounded-full [background:radial-gradient(ellipse_at_28%_22%,rgba(255,255,255,0.28),transparent_46%)]" />
      </span>
      {number !== undefined && (
        <span className="absolute -left-2 -top-2 -rotate-6 border-2 border-jet bg-lime px-1.5 py-px font-display text-[11px] font-extrabold leading-tight text-black shadow-[2px_2px_0_0_#0a0a0a]">
          {number}
        </span>
      )}
    </span>
  );
}
