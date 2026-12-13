import { cn } from "@/lib/utils/cn";

/**
 * Elemen melayang ala key visual referensi: bintang shuriken, bintang tipis hitam,
 * ledakan kecil, daun/pesawat kertas putih, cincin & bintik tinta. Semuanya dekoratif.
 */
type Kind = "shuriken" | "slash" | "spark" | "ring" | "fleck" | "leaf" | "plane" | "dot";

const INK = "#0a0a0a";

function Shape({ kind }: { kind: Kind }) {
  switch (kind) {
    case "shuriken":
      return (
        <path
          d="M12 1.5 14.3 9.7 22.5 12 14.3 14.3 12 22.5 9.7 14.3 1.5 12 9.7 9.7Z"
          fill="#fff"
          stroke={INK}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      );
    case "slash":
      return <path d="M12 0 13.1 10.9 24 12 13.1 13.1 12 24 10.9 13.1 0 12 10.9 10.9Z" fill="currentColor" />;
    case "spark":
      return (
        <polygon
          points="12.0,1.0 13.8,7.1 19.1,3.6 16.5,9.4 22.8,10.1 17.1,12.9 21.5,17.5 15.3,16.0 15.8,22.3 12.0,17.2 8.2,22.3 8.7,16.0 2.5,17.5 6.9,12.9 1.2,10.1 7.5,9.4 4.9,3.6 10.2,7.1"
          fill="#fff"
          stroke={INK}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      );
    case "ring":
      return <ellipse cx="12" cy="12" rx="8.5" ry="5.5" fill="none" stroke="currentColor" strokeWidth="2.4" />;
    case "fleck":
      return <path d="M2 13C7 3 17 4 22 11 15 14 8 16 2 13Z" fill="currentColor" />;
    case "leaf":
      return (
        <g fill="#fff" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round">
          <path d="M2 15C5 5 15 2 22 3 21 13 13 21 2 15Z" />
          <path d="M5 14 17 7" fill="none" />
        </g>
      );
    case "plane":
      return (
        <g fill="#fff" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round">
          <path d="M2 11 22 2 15 22 11 14Z" />
          <path d="M11 14 22 2" fill="none" />
        </g>
      );
    case "dot":
      return <circle cx="12" cy="12" r="4" fill="currentColor" />;
  }
}

export function Sparkle({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("h-6 w-6", className)} style={style} aria-hidden="true">
      <Shape kind="shuriken" />
    </svg>
  );
}

// a = melayang pelan, b = melayang arah lain, t = berkedip, h = lompat stop-motion (seperti animasi gambar tangan)
type Motion = "a" | "b" | "t" | "h";
type Item = { k: Kind; top: number; left: number; size: number; rot: number; m: Motion; dur: number; delay: number };

const ITEMS: Item[] = [
  { k: "shuriken", top: 8, left: 4, size: 22, rot: 12, m: "t", dur: 3.2, delay: 0 },
  { k: "slash", top: 20, left: 47, size: 26, rot: -18, m: "h", dur: 1.4, delay: 0.2 },
  { k: "leaf", top: 14, left: 30, size: 28, rot: 25, m: "a", dur: 7, delay: 1 },
  { k: "ring", top: 36, left: 8, size: 14, rot: -20, m: "b", dur: 6, delay: 0.5 },
  { k: "spark", top: 72, left: 8, size: 30, rot: 8, m: "t", dur: 2.6, delay: 0.8 },
  { k: "fleck", top: 58, left: 40, size: 16, rot: 35, m: "h", dur: 1.2, delay: 0.1 },
  { k: "plane", top: 84, left: 50, size: 26, rot: -12, m: "a", dur: 8, delay: 2 },
  { k: "slash", top: 10, left: 92, size: 22, rot: 10, m: "t", dur: 3.6, delay: 0.3 },
  { k: "shuriken", top: 62, left: 95, size: 18, rot: 20, m: "h", dur: 1.6, delay: 0.6 },
  { k: "dot", top: 28, left: 70, size: 10, rot: 0, m: "b", dur: 5, delay: 0 },
  { k: "leaf", top: 90, left: 22, size: 24, rot: -35, m: "b", dur: 9, delay: 0.4 },
  { k: "ring", top: 48, left: 86, size: 16, rot: 15, m: "h", dur: 1.8, delay: 0.9 },
  { k: "spark", top: 4, left: 62, size: 20, rot: -6, m: "h", dur: 1.5, delay: 0.7 },
  { k: "fleck", top: 78, left: 78, size: 14, rot: -30, m: "a", dur: 6.5, delay: 1.4 },
];

const MOTION_CLASS: Record<Motion, string> = {
  a: "floater-a",
  b: "floater-b",
  t: "floater-t",
  h: "floater-h",
};

/** Taburan elemen bergerak + bintik grain yang berkedip. Taruh di dalam parent `relative isolate`. */
export function SparkleField({
  className,
  mirror,
  count = ITEMS.length,
}: {
  className?: string;
  /** cerminkan posisi kiri-kanan supaya beberapa section tidak terlihat sama */
  mirror?: boolean;
  count?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn("grain pointer-events-none absolute inset-0 -z-10 overflow-hidden text-ink", className)}
    >
      {ITEMS.slice(0, count).map((p, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className={cn("floater absolute", MOTION_CLASS[p.m])}
          style={
            {
              top: `${p.top}%`,
              left: `${mirror ? 100 - p.left : p.left}%`,
              width: Math.round(p.size * 1.4),
              height: Math.round(p.size * 1.4),
              "--r": `${p.rot}deg`,
              animationDuration: `${p.dur}s`,
              animationDelay: `-${p.delay * 2}s`,
            } as React.CSSProperties
          }
        >
          <Shape kind={p.k} />
        </svg>
      ))}
    </div>
  );
}
