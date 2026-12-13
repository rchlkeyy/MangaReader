import { cn } from "@/lib/utils/cn";

/** Pseudo-random deterministik (aman untuk SSR, tidak bikin hydration mismatch). */
function rng(seed: number) {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function burstPoints(points: number, seed: number) {
  const rand = rng(seed);
  const n = points * 2;
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const outer = i % 2 === 0;
    const r = outer ? 48 * (0.88 + rand() * 0.12) : 31 * (0.82 + rand() * 0.28);
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    out.push(`${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`);
  }
  return out.join(" ");
}

const TONES = {
  ink: { shape: "fill-block stroke-paper", text: "text-blocktext" },
  white: { shape: "fill-paper stroke-ink", text: "text-ink" },
  lime: { shape: "fill-lime stroke-ink", text: "text-black" },
} as const;

/** Bentuk ledakan ala panel komik, isinya bebas (teks/angka). */
export function Burst({
  children,
  tone = "ink",
  points = 13,
  seed = 3,
  className,
}: {
  children?: React.ReactNode;
  tone?: keyof typeof TONES;
  points?: number;
  seed?: number;
  className?: string;
}) {
  return (
    <div className={cn("relative grid place-items-center", TONES[tone].text, className)}>
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <polygon
          points={burstPoints(points, seed)}
          strokeWidth={3}
          strokeLinejoin="round"
          className={TONES[tone].shape}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="relative text-center leading-none">{children}</div>
    </div>
  );
}
