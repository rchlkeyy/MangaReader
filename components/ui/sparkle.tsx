import { cn } from "@/lib/utils/cn";

export function Sparkle({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("h-6 w-6", className)} style={style} aria-hidden="true">
      <path
        d="M12 1.5 14.3 9.7 22.5 12 14.3 14.3 12 22.5 9.7 14.3 1.5 12 9.7 9.7Z"
        fill="#fff"
        stroke="#0a0a0a"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const SPOTS = [
  { top: "9%", left: "4%", s: "h-5 w-5", r: "rotate-12" },
  { top: "22%", left: "47%", s: "h-4 w-4", r: "-rotate-12" },
  { top: "74%", left: "9%", s: "h-7 w-7", r: "rotate-45" },
  { top: "86%", left: "52%", s: "h-5 w-5", r: "rotate-6" },
  { top: "12%", left: "93%", s: "h-6 w-6", r: "-rotate-6" },
  { top: "62%", left: "96%", s: "h-4 w-4", r: "rotate-12" },
];

/** Percikan putih kecil yang ditaburkan di latar (dekoratif saja). */
export function SparkleField({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 -z-10", className)}>
      {SPOTS.map((p, i) => (
        <Sparkle key={i} className={cn("absolute", p.s, p.r)} style={{ top: p.top, left: p.left }} />
      ))}
    </div>
  );
}
