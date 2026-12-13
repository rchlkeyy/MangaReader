// Chroma key untuk aset VFX manga: foreground hanya hitam / putih / abu (netral),
// background hijau lime. Tiap piksel dimodelkan sebagai C = u*(1,1,1) + a*K, lalu
// "a" (porsi hijau) dipakai untuk alpha dan untuk meng-unmix warna (tanpa green spill).

export type RGB = [number, number, number];

export const DEFAULT_KEY: RGB = [174, 254, 0]; // warna background asli di video (~#AEFE00)

export function parseColor(input: unknown): RGB | null {
  if (Array.isArray(input) && input.length >= 3) return [input[0], input[1], input[2]];
  if (typeof input !== "string") return null;
  const m = input.trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  let h = m[1]!;
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

// Ambil warna key dari 4 sudut frame (rata-rata blok 2x2). Hanya sudut yang memang hijau dipakai.
export function detectKeyColor(data: Uint8ClampedArray, w: number, h: number, fallback: RGB = DEFAULT_KEY): RGB {
  const corners: [number, number][] = [[0, 0], [w - 2, 0], [0, h - 2], [w - 2, h - 2]];
  let r = 0, g = 0, b = 0, n = 0;
  for (const [x0, y0] of corners) {
    let pr = 0, pg = 0, pb = 0, c = 0;
    for (let dy = 0; dy < 2; dy++) {
      for (let dx = 0; dx < 2; dx++) {
        const x = Math.min(w - 1, Math.max(0, x0 + dx));
        const y = Math.min(h - 1, Math.max(0, y0 + dy));
        const i = (y * w + x) * 4;
        pr += data[i]!; pg += data[i + 1]!; pb += data[i + 2]!; c++;
      }
    }
    pr /= c; pg /= c; pb /= c;
    if (pg > 180 && pg - Math.max(pr, pb) > 60) { r += pr; g += pg; b += pb; n++; }
  }
  return n ? [r / n, g / n, b / n] : fallback;
}

/** Ubah data RGBA in-place: hijau -> transparan. */
export function applyChromaKey(
  data: Uint8ClampedArray,
  key: RGB,
  { low = 0.06, high = 0.92, despill = true }: { low?: number; high?: number; despill?: boolean } = {}
) {
  const [kr, kg, kb] = key as RGB;
  const S = kr + kg + kb;
  const KK = kr * kr + kg * kg + kb * kb;
  const det = 3 * KK - S * S;
  if (det <= 1) return; // key abu-abu: model tidak berlaku
  const invDet = 1 / det;
  const span = Math.max(1e-3, high - low);

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]!, g = data[i + 1]!, b = data[i + 2]!;
    const a = (3 * (kr * r + kg * g + kb * b) - S * (r + g + b)) * invDet;

    let alpha: number;
    if (a <= low) alpha = 1;
    else if (a >= high) alpha = 0;
    else {
      const t = (a - low) / span;
      alpha = 1 - t * t * (3 - 2 * t);
    }

    if (alpha === 0) {
      data[i] = data[i + 1] = data[i + 2] = data[i + 3] = 0;
      continue;
    }

    let nr = r, ng = g, nb = b;
    if (a > 0) {
      const ac = a > 0.98 ? 0.98 : a;
      const inv = 1 / (1 - ac);
      nr = (r - ac * kr) * inv;
      ng = (g - ac * kg) * inv;
      nb = (b - ac * kb) * inv;
      nr = nr < 0 ? 0 : nr > 255 ? 255 : nr;
      ng = ng < 0 ? 0 : ng > 255 ? 255 : ng;
      nb = nb < 0 ? 0 : nb > 255 ? 255 : nb;
    }
    if (despill) {
      const m = nr > nb ? nr : nb;
      if (ng > m) ng = m;
    }
    data[i] = nr;
    data[i + 1] = ng;
    data[i + 2] = nb;
    data[i + 3] = alpha * 255;
  }
}
