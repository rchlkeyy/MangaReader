"use client";

// Overlay VFX manga bertransparan (chroma key via <canvas>).
// Sumber video: /public/vfx/video_1..5.mp4 (latar hijau, di-key-kan di browser).

import { useEffect, useRef, useState } from "react";
import { applyChromaKey, detectKeyColor, DEFAULT_KEY } from "@/lib/vfx/chroma-key";
import type { RGB } from "@/lib/vfx/chroma-key";

export type VfxId = 1 | 2 | 3 | 4 | 5;

export const VFX: Record<VfxId, string> = {
  1: "/vfx/video_1.mp4", // percikan diagonal ke kanan atas (3.4s)
  2: "/vfx/video_2.mp4", // percikan horizontal + 2 gelembung (5.2s)
  3: "/vfx/video_3.mp4", // kilatan 4 sudut + cincin kecil + partikel (5.8s)
  4: "/vfx/video_4.mp4", // letupan bergerigi / cipratan tinta (5.9s)
  5: "/vfx/video_5.mp4", // bintang 4 sudut hitam + bola + titik tinta (6.3s)
};

/** Ukuran asli video (px): [lebar, tinggi]. Dipakai untuk menghitung kotak sebelum video dimuat. */
export const VFX_NATIVE: Record<VfxId, [number, number]> = {
  1: [102, 74],
  2: [122, 114],
  3: [160, 120],
  4: [140, 124],
  5: [156, 128],
};

const MAX_CANVAS_WIDTH = 720; // batas resolusi internal canvas (hemat CPU)

export function ChromaVfx({
  src,
  width,
  height,
  left,
  top,
  flipX = false,
  low = 0.06,
  high = 0.92,
  despill = true,
  className,
  style,
}: {
  src: VfxId;
  width: number;
  height: number;
  left: number;
  top: number;
  flipX?: boolean;
  low?: number;
  high?: number;
  despill?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const url = VFX[src];

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    video.muted = true; // autoplay butuh muted; React tidak selalu merender atributnya
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    let lastTime = -1;
    let visible = true;
    let key: RGB | null = null;
    let warned = false;
    let disposed = false;

    const fitCanvas = () => {
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      if (!vw || !vh) return false;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || vw;
      const w = Math.max(1, Math.round(Math.min(cssW * dpr, MAX_CANVAS_WIDTH)));
      const h = Math.max(1, Math.round((w * vh) / vw));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        lastTime = -1;
      }
      return true;
    };

    const onMeta = () => {
      if (disposed) return;
      setReady(true);
      if (reduceMotion) {
        video.pause();
        try {
          video.currentTime = Math.min(1, (video.duration || 2) / 2);
        } catch {}
      } else if (visible) {
        video.play().catch(() => {});
      }
    };

    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (!visible || video.readyState < 2) return;
      if (video.currentTime === lastTime) return;
      if (!fitCanvas()) return;
      lastTime = video.currentTime;

      const { width: cw, height: ch } = canvas;
      ctx.clearRect(0, 0, cw, ch);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(video, 0, 0, cw, ch);

      try {
        const frame = ctx.getImageData(0, 0, cw, ch);
        if (!key) key = detectKeyColor(frame.data, cw, ch, DEFAULT_KEY);
        applyChromaKey(frame.data, key, { low, high, despill });
        ctx.putImageData(frame, 0, 0);
      } catch (err) {
        if (!warned) {
          warned = true;
          console.warn("[ChromaVfx] getImageData gagal (video harus satu domain / CORS).", err);
        }
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        visible = entry.isIntersecting;
        if (reduceMotion) return;
        if (visible) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    video.addEventListener("loadedmetadata", onMeta);
    if (video.readyState >= 1) onMeta();
    raf = requestAnimationFrame(draw);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      video.removeEventListener("loadedmetadata", onMeta);
      video.pause();
    };
  }, [url, low, high, despill]);

  return (
    <>
      {/* Video sumber: tidak pakai display:none karena iOS Safari bisa berhenti men-decode. */}
      <video
        ref={videoRef}
        src={url}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
        style={{ position: "fixed", width: 1, height: 1, opacity: 0, pointerEvents: "none", left: 0, top: 0 }}
      />
      <canvas
        ref={canvasRef}
        className={className}
        aria-hidden="true"
        style={{
          position: "absolute",
          left,
          top,
          width,
          height,
          transform: flipX ? "scaleX(-1)" : undefined,
          opacity: ready ? 1 : 0,
          pointerEvents: "none",
          userSelect: "none",
          ...style,
        }}
      />
    </>
  );
}
