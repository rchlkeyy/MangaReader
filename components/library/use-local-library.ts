"use client";

import { useEffect, useState } from "react";
import { LIBRARY_EVENT } from "@/lib/local-library";

/** Membaca data dari localStorage setelah halaman tampil, dan menyegarkannya saat berubah (juga dari tab lain). */
export function useLocalLibrary<T>(read: () => T): T | null {
  const [data, setData] = useState<T | null>(null);

  useEffect(() => {
    const refresh = () => setData(read());
    refresh();
    window.addEventListener(LIBRARY_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(LIBRARY_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return data;
}
