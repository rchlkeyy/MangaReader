"use client";

import { useEffect, useRef, useState } from "react";
import { ChromaVfx, VFX_NATIVE, type VfxId } from "./chroma-vfx";

/**
 * Memunculkan elemen VFX secara ACAK, HANYA di ruang kosong sebuah section.
 *
 * - Setiap "slot" memilih video, ukuran, arah hadap, dan posisi secara acak, bertahan beberapa detik,
 *   memudar, lalu muncul lagi di tempat kosong lain dengan video lain (jadi tidak pernah sama terus).
 * - Ruang kosong dihitung dengan mengukur semua yang "ada isinya": baris teks, gambar, tombol, ikon,
 *   input, serta kotak yang punya latar/garis/bayangan (kartu). Elemen VFX tidak pernah ditaruh di
 *   atasnya. Kalau tidak ada tempat yang cukup, slot menunggu lalu mencoba lagi.
 * - Diukur ulang saat ukuran layar atau isi halaman berubah. Elemen yang jadi menimpa konten
 *   langsung dipindahkan.
 *
 * Pakai di dalam parent yang `position: relative`. Tandai area dekoratif dengan `data-vfx-ignore`
 * kalau tidak boleh dianggap penghalang (mis. gambar latar).
 */
export type VfxFieldProps = {
  /** jumlah slot (elemen yang tampil bersamaan) di layar lebar; di HP otomatis maksimal 3 */
  count?: number;
  /** video yang boleh dipakai (default semua 1..5) */
  pool?: VfxId[];
  minWidth?: number;
  maxWidth?: number;
};

type Phase = "off" | "on" | "fading";
type Slot = { seq: number; token: number; phase: Phase; src: VfxId; x: number; y: number; w: number; h: number; flipX: boolean };

const ALL: VfxId[] = [1, 2, 3, 4, 5];
const rand = (a: number, b: number) => a + Math.random() * (b - a);

type Rect = { l: number; t: number; r: number; b: number };
type Placed = { src: VfxId; x: number; y: number; w: number; h: number; flipX?: boolean };

const EDGE = 10; // jarak minimal dari tepi section
const GAP_CONTENT = 22; // jarak minimal dari teks/gambar/kartu
const GAP_VFX = 48; // jarak minimal antar elemen VFX

const MEDIA_TAGS = new Set(["IMG", "VIDEO", "CANVAS", "INPUT", "TEXTAREA", "SELECT", "BUTTON", "IFRAME"]);

function parseAlpha(color: string): number {
  const m = color.match(/rgba?\(([^)]+)\)/);
  if (!m) return 0;
  const parts = (m[1] ?? "").split(/[,\s/]+/).filter(Boolean);
  return parts.length > 3 ? parseFloat(parts[3] ?? "1") : 1;
}

function collectObstacles(container: HTMLElement): Rect[] {
  const cb = container.getBoundingClientRect();
  const out: Rect[] = [];
  const push = (r: DOMRect | DOMRectReadOnly) => {
    if (r.width <= 0 || r.height <= 0) return;
    const rect = { l: r.left - cb.left, t: r.top - cb.top, r: r.right - cb.left, b: r.bottom - cb.top };
    if (rect.r < 0 || rect.b < 0 || rect.l > cb.width || rect.t > cb.height) return;
    out.push(rect);
  };
  const skip = (el: Element | null) => !el || !!el.closest("[data-vfx-ignore],[data-vfx-layer],script,style,noscript");

  // 1) baris-baris teks (tiap baris, bukan kotak blok penuh)
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.nodeValue || !n.nodeValue.trim()) continue;
    if (skip(n.parentElement)) continue;
    range.selectNodeContents(n);
    for (const r of Array.from(range.getClientRects())) push(r);
  }

  // 2) media, kontrol, ikon, dan kotak bergaya (kartu, tombol, label, garis, bayangan)
  const area = cb.width * cb.height;
  for (const el of Array.from(container.querySelectorAll("*"))) {
    if (skip(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    if (MEDIA_TAGS.has(el.tagName) || el.localName === "svg") {
      push(r);
      continue;
    }
    if (r.width * r.height > area * 0.85) continue; // pembungkus selebar section: bukan konten
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    const styled =
      parseAlpha(cs.backgroundColor) > 0.05 ||
      cs.backgroundImage !== "none" ||
      cs.boxShadow !== "none" ||
      parseFloat(cs.borderTopWidth) > 0 ||
      parseFloat(cs.borderRightWidth) > 0 ||
      parseFloat(cs.borderBottomWidth) > 0 ||
      parseFloat(cs.borderLeftWidth) > 0;
    if (styled) push(r);
  }
  return out;
}

function hits(a: Rect, b: Rect, gap: number) {
  return a.l < b.r + gap && a.r > b.l - gap && a.t < b.b + gap && a.b > b.t - gap;
}

function overlapsContent(box: Rect, obstacles: Rect[]) {
  return obstacles.some((o) => hits(box, o, GAP_CONTENT));
}

export function VfxField({ count = 4, pool = ALL, minWidth = 100, maxWidth = 170 }: VfxFieldProps) {
  const layerRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<Slot[]>([]);

  useEffect(() => {
    const layer = layerRef.current;
    const container = layer?.parentElement;
    if (!layer || !container) return;

    const reduce = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let alive = true;
    let W = 0;
    let H = 0;
    let scale = 1;
    let maxActive = count;
    let obstacles: Rect[] = [];
    const timers = new Set<ReturnType<typeof setTimeout>>();

    const slots: Slot[] = Array.from({ length: count }, () => ({
      seq: 0, token: 0, phase: "off", src: 1, x: 0, y: 0, w: 0, h: 0, flipX: false,
    }));
    const publish = () => setView(slots.map((s) => ({ ...s })));
    const later = (fn: () => void, ms: number) => {
      const t = setTimeout(() => {
        timers.delete(t);
        if (alive) fn();
      }, ms);
      timers.add(t);
    };

    const box = (s: Slot): Rect => ({ l: s.x, t: s.y, r: s.x + s.w, b: s.y + s.h });

    const retire = (i: number, respawnAfter: number) => {
      const s = slots[i]!;
      const token = ++s.token;
      if (s.phase === "on") {
        s.phase = "fading";
        publish();
      }
      later(() => {
        if (s.token !== token) return;
        s.phase = "off";
        publish();
        later(() => spawn(i), respawnAfter);
      }, 650);
    };

    const spawn = (i: number) => {
      const s = slots[i]!;
      const token = ++s.token;
      if (i >= maxActive || !W) {
        later(() => s.token === token && spawn(i), 3000); // layar mungkin dilebarkan nanti
        return;
      }

      // video acak, usahakan beda dari yang sedang tampil di slot lain
      const inUse = new Set(slots.filter((o, j) => j !== i && o.phase !== "off").map((o) => o.src));
      const choices = pool.filter((p) => !inUse.has(p));
      const list = choices.length ? choices : pool;
      const src = list[Math.floor(Math.random() * list.length)]!;
      const [nw, nh] = VFX_NATIVE[src];
      const w = Math.round(rand(minWidth, maxWidth) * scale);
      const h = Math.round((w * nh) / nw);

      let spot: { x: number; y: number } | null = null;
      if (w + EDGE * 2 <= W && h + EDGE * 2 <= H) {
        for (let tries = 0; tries < 300 && !spot; tries++) {
          const x = rand(EDGE, W - w - EDGE);
          const y = rand(EDGE, H - h - EDGE);
          const b: Rect = { l: x, t: y, r: x + w, b: y + h };
          if (overlapsContent(b, obstacles)) continue;
          if (slots.some((o, j) => j !== i && o.phase !== "off" && hits(b, box(o), GAP_VFX))) continue;
          spot = { x, y };
        }
      }
      if (!spot) {
        later(() => s.token === token && spawn(i), rand(2000, 4000)); // belum ada tempat kosong, coba lagi nanti
        return;
      }

      Object.assign(s, { seq: s.seq + 1, phase: "on" as Phase, src, x: spot.x, y: spot.y, w, h, flipX: Math.random() < 0.5 });
      publish();
      if (!reduce) {
        later(() => s.token === token && retire(i, rand(400, 3500)), rand(5500, 10500));
      }
    };

    const measure = () => {
      W = container.clientWidth;
      H = container.clientHeight;
      scale = W < 640 ? 0.6 : W < 900 ? 0.8 : 1;
      maxActive = W < 640 ? Math.min(count, 3) : count;
      obstacles = collectObstacles(container);
      // slot yang sekarang jadi menimpa konten (layout berubah) langsung dipindah
      slots.forEach((s, i) => {
        if (s.phase !== "on") return;
        const b = box(s);
        if (i >= maxActive || b.r > W || b.b > H || overlapsContent(b, obstacles)) retire(i, rand(200, 900));
      });
    };

    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = (delay = 220) => {
      clearTimeout(timer);
      timer = setTimeout(() => alive && measure(), delay);
    };

    // tunggu animasi masuk (±1 detik) dan font selesai dimuat sebelum mengukur
    later(() => {
      measure();
      slots.forEach((_, i) => later(() => spawn(i), rand(0, 2500))); // muncul bergantian, tidak serentak
    }, 1150);
    document.fonts?.ready.then(() => schedule(300));
    const onResize = () => schedule();
    window.addEventListener("resize", onResize);

    const ro = new ResizeObserver(() => schedule());
    ro.observe(container);
    // isi berubah (filter pencarian, ganti halaman, dll.): ukur ulang
    const mo = new MutationObserver((records) => {
      if (records.every((r) => layer.contains(r.target))) return; // abaikan perubahan dari layer ini sendiri
      schedule(350);
    });
    mo.observe(container, { childList: true, subtree: true, characterData: true });

    return () => {
      alive = false;
      clearTimeout(timer);
      timers.forEach(clearTimeout);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("resize", onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={layerRef} data-vfx-layer aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {view.map(
        (s, i) =>
          s.phase !== "off" && (
            <ChromaVfx
              key={`${i}-${s.seq}`}
              src={s.src}
              width={s.w}
              height={s.h}
              left={s.x}
              top={s.y}
              flipX={s.flipX}
              className="dark:invert"
              style={{ transition: "opacity .6s ease", ...(s.phase === "fading" ? { opacity: 0 } : {}) }}
            />
          )
      )}
    </div>
  );
}
