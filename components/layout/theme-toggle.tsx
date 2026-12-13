"use client";

import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/**
 * Tombol ganti mode terang/gelap. Pilihan disimpan di localStorage ("theme"),
 * dan diterapkan lebih awal lewat skrip di <head> (lihat app/layout.tsx) supaya tidak berkedip.
 * Ikon dipilih lewat CSS (dark:) jadi tidak perlu state dan aman dari hydration mismatch.
 */
export function ThemeToggle({ className, withLabel }: { className?: string; withLabel?: boolean }) {
  const toggle = () => {
    const root = document.documentElement;
    const next = root.classList.contains("dark") ? "light" : "dark";
    root.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("theme", next);
    } catch {
      // abaikan kalau storage diblokir
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className={cn("inline-flex items-center justify-center gap-1.5", className)}
      aria-label="Ganti mode terang/gelap"
      title="Ganti mode terang/gelap"
    >
      <Moon size={16} className="dark:hidden" />
      <Sun size={16} className="hidden dark:block" />
      {withLabel && (
        <>
          <span className="dark:hidden">Mode Gelap</span>
          <span className="hidden dark:inline">Mode Terang</span>
        </>
      )}
    </button>
  );
}
